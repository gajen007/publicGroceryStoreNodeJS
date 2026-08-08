//const io = require("socket.io")();
const io = require("socket.io")({ cors: { origin: "*" } });

const ADMIN_EMAIL = "admin@gmail.com";

let _pool = null;   // will be set before any connection arrives

async function resolveUserEmail(orderID, userType, conn) {
  if (userType === "customer") {
    const [rows] = await conn.execute(
      "SELECT customerEmail FROM orders WHERE orderID = ?",
      [orderID]
    );
    return rows[0]?.customerEmail ?? null;
  } else if (userType === "driver") {
    const [rows] = await conn.execute(
      `SELECT d.driverEmail
       FROM assignments a
       JOIN drivers d ON d.driverID = a.driverID
       WHERE a.orderID = ? AND a.status NOT IN ('rejected','withdrawn','returned')
       ORDER BY a.awaitedSince DESC
       LIMIT 1`,
      [orderID]
    );
    return rows[0]?.driverEmail ?? null;
  } else {
    return ADMIN_EMAIL;
  }
}

  io.on("connection", (socket) => {
    console.info(`Client connected [id=${socket.id}]`);

    socket.on("needChatsForThisOrder", async (fromClient) => {
      const { orderID, userType } = fromClient;
      const conn = await _pool.getConnection();
      try {
        const TARGET_USER_EMAIL = await resolveUserEmail(orderID, userType, conn);
        if (!TARGET_USER_EMAIL) { socket.emit("chatsAboutOrder", []); return; }

        socket.join(TARGET_USER_EMAIL);

        const [rows] = await conn.execute(
          `SELECT recordID, sentBy, opponentType, message, sent
           FROM chats WHERE orderID = ? ORDER BY sent ASC`,
          [orderID]
        );
        io.to(TARGET_USER_EMAIL).emit("chatsAboutOrder", rows);
      } catch (err) {
        console.error("needChatsForThisOrder error:", err);
      } finally {
        conn.release();
      }
    });

    socket.on("postThisChat", async (fromClient) => {
      const { orderID, opponentType, senderType, chatMessage } = fromClient;
      const conn = await _pool.getConnection();
      try {
        const TARGET_USER_EMAIL = await resolveUserEmail(orderID, senderType, conn);
        if (!TARGET_USER_EMAIL) return;

        const [result] = await conn.execute(
          `INSERT INTO chats (orderID, sentBy, opponentType, message) VALUES (?, ?, ?, ?)`,
          [orderID, senderType, opponentType, chatMessage]
        );

        const [rows] = await conn.execute(
          `SELECT recordID, sentBy, opponentType, message, sent FROM chats WHERE recordID = ?`,
          [result.insertId]
        );
        const newChat = rows[0];

        io.to(TARGET_USER_EMAIL).emit("newChatReceived", newChat);

        const opponentEmail = await resolveUserEmail(orderID, opponentType, conn);
        if (opponentEmail && opponentEmail !== TARGET_USER_EMAIL) {
          io.to(opponentEmail).emit("newChatReceived", newChat);
        }
        if (TARGET_USER_EMAIL !== ADMIN_EMAIL && opponentEmail !== ADMIN_EMAIL) {
          io.to(ADMIN_EMAIL).emit("newChatReceived", newChat);
        }
      } catch (err) {
        console.error("postThisChat error:", err);   // you'll now actually see this
      } finally {
        conn.release();
      }
    });
  });

  const socketapi = {
  io,
  init(pool) {          // call this from index.js after DB is ready
    _pool = pool;
  }
};

module.exports = socketapi;