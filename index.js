require('dotenv').config(); // must be at the very top, before anything reads process.env
const http = require("http");
const express  = require('express');
//const mysql    = require('mysql2');
const mysql = require('mysql2/promise');
const socketapi = require("./socketapi");   // just require, don't init yet
const app  = express();
const PORT = process.env.PORT || 3000;
const redisClient = require('./redisClient');

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

db.getConnection()
  .then((connection) => {
    console.log("Connected to MySQL database.");
    connection.release();

    // 1. inject the pool BEFORE the server starts
    socketapi.init(db);

    // 2. create server and attach socket.io
    const server = http.createServer(app);
    socketapi.io.attach(server);

    // 3. only NOW start listening
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });

const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const md5      = require('md5');

// ─── CORS ────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Content-Length, Accept-Encoding');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const cors = require('cors');

app.use(cors({
  origin: '*', 
  methods: ['GET'],
}));

app.use('/images', express.static(path.join(__dirname, 'images')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const upload = multer({ dest: 'tmp_uploads/' });

const sendJson = (res, data) => res.json(data);

app.post('/groceryStore/adminSignUp', async (req, res) => {
  const { name, email, pwd } = req.body;
  if (!name || !email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: name, email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'INSERT INTO admin (adminEmail, adminPassword) VALUES (?, ?)';
  try {
    await db.query(sql, [email, encrypted]);
    sendJson(res, { result: true, message: 'Successfully Registered. You can login now' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error; Failed to Register..!' });
  }
});

app.post('/groceryStore/adminLogin', async (req, res) => {
  const { email, pwd } = req.body;
  if (!email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'SELECT * FROM admin WHERE adminEmail = ? AND adminPassword = ?';
  try {
    const [rows] = await db.query(sql, [email, encrypted]);
    if (rows.length === 1) return sendJson(res, { result: true, message: 'Logged In' });
    sendJson(res, { result: false, message: 'Incorrect Username and/or Password' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/customerSignUp', async (req, res) => {
  const { name, email, pwd } = req.body;
  if (!name || !email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: name, email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'INSERT INTO customers (customerName, customerEmail, customerPassword) VALUES (?, ?, ?)';
  try {
    await db.query(sql, [name, email, encrypted]);
    sendJson(res, { result: true, message: 'Successfully Registered. You can login now' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error; Failed to Register..!' });
  }
});

app.post('/groceryStore/customerLogin', async (req, res) => {
  const { email, pwd } = req.body;
  if (!email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'SELECT * FROM customers WHERE customerEmail = ? AND customerPassword = ?';
  try {
    const [rows] = await db.query(sql, [email, encrypted]);
    if (rows.length === 1) return sendJson(res, { result: true, name: rows[0].customerName, message: 'Logged In' });
    sendJson(res, { result: false, message: 'Incorrect Username and/or Password' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/driverSignUp', async (req, res) => {
  const { name, email, pwd } = req.body;
  if (!name || !email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: name, email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'INSERT INTO drivers (driverName, driverEmail, driverPassword) VALUES (?, ?, ?)';
  try {
    await db.query(sql, [name, email, encrypted]);
    sendJson(res, { result: true, message: 'Successfully Registered. You can login now' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error; Failed to Register..!' });
  }
});

app.post('/groceryStore/driverLogin', async (req, res) => {
  const { email, pwd } = req.body;
  if (!email || !pwd)
    return sendJson(res, { result: false, message: 'Missing required fields: email, pwd' });

  const encrypted = md5(pwd);
  const sql = 'SELECT * FROM drivers WHERE driverEmail = ? AND driverPassword = ?';
  try {
    const [rows] = await db.query(sql, [email, encrypted]);
    if (rows.length === 1) return sendJson(res, { result: true, driverObject: rows[0], message: 'Logged In' });
    sendJson(res, { result: false, message: 'Incorrect Username and/or Password' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

//REDIS is used
/*
if db.query throws, you're currently not invalidating anything, which is fine,
but if Redis itself is down, redisClient.get/setEx will throw and get uncaught since it's outside the try/catch.
You may want to wrap the whole handler in try/catch, or at least add a .catch() fallback,
so a Redis outage doesn't 500 your entire endpoint when your DB is otherwise healthy.
*/
app.get('/groceryStore/getAllCategories', async (req, res) => {
  let cached = null;
  try {
    cached = await redisClient.get("allCategories");
  } catch (err) {
    console.error('Redis unavailable, falling back to DB', err);
  }

  if (cached) {
    console.log("allCategories from cache");
    return sendJson(res, JSON.parse(cached));
  }

  const sql = 'SELECT c.categoryID, c.categoryName, c.imageURL, c.description, c.status FROM categories c ORDER BY c.categoryID';
  try {
    const [rows] = await db.query(sql);
    console.log("allCategories from DB");
    redisClient.setEx("allCategories", 3600, JSON.stringify(rows)).catch(err => console.error('Cache set failed', err));
    return sendJson(res, rows);
  } catch (err) {
    console.error(err);
    return sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleCategory', async (req, res) => {
  const { categoryID } = req.query;
  if (!categoryID)
    return sendJson(res, { result: false, message: 'Missing required query param: categoryID' });

  const sql = `
    SELECT 
      c.categoryID, c.categoryName, c.imageURL, c.description, c.status,
      (SELECT COUNT(*) FROM products p WHERE p.categoryID = c.categoryID) AS productsCount
    FROM categories c
    WHERE c.categoryID = ?`;
  try {
    const [rows] = await db.query(sql, [categoryID]);
    sendJson(res, rows[0] || null);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getCategoryImageURL', async (req, res) => {
  const { categoryID } = req.query;
  if (!categoryID)
    return sendJson(res, { result: false, message: 'Missing required query param: categoryID' });

  try {
    const [rows] = await db.query('SELECT imageURL FROM categories WHERE categoryID = ?', [categoryID]);
    sendJson(res, rows[0] ? rows[0].imageURL : null);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/addNewProductCategory', upload.single('fileToUpload'), async (req, res) => {
  if (!req.file)
    return sendJson(res, { result: false, message: 'Please add an Image for this category..!' });

  const { categoryName, description } = req.body;
  if (!categoryName || !description)
    return sendJson(res, { result: false, message: 'Missing required fields: categoryName, description' });

  try {
    const [existing] = await db.query('SELECT * FROM categories WHERE categoryName = ?', [categoryName]);
    if (existing.length > 0)
      return sendJson(res, { result: false, message: 'Sorry; This Category is already added..!' });

    const [result] = await db.query('INSERT INTO categories (categoryName, description) VALUES (?, ?)', [categoryName, description]);
    const categoryID = result.insertId;

    const uploadPath = path.join(__dirname, '..', 'public_html', 'groceryStore', 'images', 'categoryImages', String(categoryID));
    const destFile   = path.join(uploadPath, req.file.originalname);

    await fs.promises.mkdir(uploadPath, { recursive: true });
    await fs.promises.rename(req.file.path, destFile);

    const relativeURL = `images/categoryImages/${categoryID}/${req.file.originalname}`;
    await db.query('UPDATE categories SET imageURL = ? WHERE categoryID = ?', [relativeURL, categoryID]);

    sendJson(res, { result: true, message: 'Category with Image has been added/edited..!', categoryID });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database or File Error; Unable to add Category' });
  }
});

app.post('/groceryStore/editCategory', upload.single('fileToUpload'), async (req, res) => {
  const { categoryID, categoryName, description } = req.body;
  if (!categoryID || !categoryName || !description)
    return sendJson(res, { result: false, message: 'Missing required fields: categoryID, categoryName, description' });

  try {
    await db.query(
      'UPDATE categories SET categoryName = ?, description = ? WHERE categoryID = ?',
      [categoryName, description, categoryID]
    );

    if (!req.file)
      return sendJson(res, { result: true, message: 'Category edited Successfully', categoryID });

    const [rows] = await db.query('SELECT imageURL FROM categories WHERE categoryID = ?', [categoryID]);
    const uploadPath = path.join(__dirname, 'images', 'categoryImages', String(categoryID));
    const destFile   = path.join(uploadPath, req.file.originalname);
    const oldFile    = rows[0] ? path.join(__dirname, rows[0].imageURL) : null;

    if (oldFile && fs.existsSync(oldFile)) {
      await fs.promises.unlink(oldFile);
      await fs.promises.rmdir(uploadPath).catch(() => {}); // ignore if not empty
    }

    await fs.promises.mkdir(uploadPath, { recursive: true });
    await fs.promises.rename(req.file.path, destFile);

    const relativeURL = `images/categoryImages/${categoryID}/${req.file.originalname}`;
    await db.query('UPDATE categories SET imageURL = ? WHERE categoryID = ?', [relativeURL, categoryID]);

    sendJson(res, { result: true, message: 'Category with Image has been added/edited..!', categoryID });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database or File Error; Unable to edit Category' });
  }
});

app.get('/groceryStore/getAllProducts', async (req, res) => {
  const sql = `
    SELECT p.productID, p.productName, p.imageURL, p.description,
           p.unitPrice, p.measuredBy, c.categoryName
    FROM products p
    JOIN categories c ON c.categoryID = p.categoryID
    WHERE p.status = 'ACTIVE'
    ORDER BY p.productName`;
  try {
    const [rows] = await db.query(sql);
    sendJson(res, rows);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getProductsOfCategory', async (req, res) => {
  const { categoryID } = req.query;
  if (!categoryID)
    return sendJson(res, { result: false, message: 'Missing required query param: categoryID' });

  const sql = `
    SELECT c.categoryName, p.productID, p.productName, p.unitPrice,
           p.measuredBy, p.imageURL, p.status, p.categoryID, p.description
    FROM products p
    JOIN categories c ON c.categoryID = p.categoryID
    WHERE p.categoryID = ?
    ORDER BY p.productName`;
  try {
    const [rows] = await db.query(sql, [categoryID]);
    sendJson(res, rows);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleProductOnly', async (req, res) => {
  const { productID } = req.query;
  if (!productID)
    return sendJson(res, { result: false, message: 'Missing required query param: productID' });

  const sql = `
    SELECT p.productID, p.productName, p.unitPrice, p.measuredBy,
           p.imageURL, p.description, p.categoryID, p.status
    FROM products p
    WHERE p.productID = ?`;
  try {
    const [rows] = await db.query(sql, [productID]);
    sendJson(res, rows[0] || null);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/searchProductByName', async (req, res) => {
  const { searchedKey } = req.query;
  if (!searchedKey)
    return sendJson(res, { result: false, message: 'Missing required query param: searchedKey' });

  const sql = `
    SELECT p.productID, p.productName, p.imageURL, p.unitPrice, p.description, c.categoryName
    FROM products p
    JOIN categories c ON c.categoryID = p.categoryID
    WHERE p.productName LIKE ?`;
  try {
    const [rows] = await db.query(sql, [`%${searchedKey}%`]);
    sendJson(res, rows);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getProductImageURL', async (req, res) => {
  const { productID } = req.query;
  if (!productID)
    return sendJson(res, { result: false, message: 'Missing required query param: productID' });

  try {
    const [rows] = await db.query('SELECT imageURL FROM products WHERE productID = ?', [productID]);
    sendJson(res, rows[0] ? rows[0].imageURL : null);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/addProduct', upload.single('fileToUpload'), async (req, res) => {
  if (!req.file)
    return sendJson(res, { result: false, message: 'No File Selected' });

  const { productName, categoryID, description, unitPrice, measuredBy } = req.body;
  if (!productName || !categoryID || !description || !unitPrice || !measuredBy)
    return sendJson(res, { result: false, message: 'Missing required product fields' });

  try {
    const [existing] = await db.query(
      'SELECT * FROM products WHERE productName = ? AND categoryID = ?',
      [productName, categoryID]
    );
    if (existing.length > 0)
      return sendJson(res, { result: false, message: 'Sorry; This Product is already added..!' });

    const [result] = await db.query(
      "INSERT INTO products (productName, categoryID, description, unitPrice, measuredBy, status) VALUES (?, ?, ?, ?, ?, 'ACTIVE')",
      [productName, categoryID, description, unitPrice, measuredBy]
    );
    const productID  = result.insertId;
    const uploadPath = path.join(__dirname, '..', 'public_html', 'groceryStore', 'images', 'productImages', String(productID));
    const destFile   = path.join(uploadPath, req.file.originalname);

    await fs.promises.mkdir(uploadPath, { recursive: true });
    await fs.promises.rename(req.file.path, destFile);

    const relativeURL = `images/productImages/${productID}/${req.file.originalname}`;
    await db.query('UPDATE products SET imageURL = ? WHERE productID = ?', [relativeURL, productID]);

    sendJson(res, { result: true, message: 'Product with Image has been added/edited..!', productID });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database or File Error; Unable to add Product' });
  }
});

app.post('/groceryStore/editProduct', upload.single('fileToUpload'), async (req, res) => {
  const { productID, categoryID, productName, description, unitPrice, measuredBy } = req.body;
  if (!productID || !categoryID || !productName || !description || !unitPrice || !measuredBy)
    return sendJson(res, { result: false, message: 'Missing required product fields' });

  try {
    await db.query(
      'UPDATE products SET productName = ?, categoryID = ?, description = ?, unitPrice = ?, measuredBy = ? WHERE productID = ?',
      [productName, categoryID, description, unitPrice, measuredBy, productID]
    );

    if (!req.file)
      return sendJson(res, { result: true, message: 'Product edited Successfully', productID });

    const [rows] = await db.query('SELECT imageURL FROM products WHERE productID = ?', [productID]);
    const uploadPath = path.join(__dirname, 'images', 'productImages', String(productID));
    const destFile   = path.join(uploadPath, req.file.originalname);
    const oldFile    = rows[0] ? path.join(__dirname, rows[0].imageURL) : null;

    if (oldFile && fs.existsSync(oldFile)) {
      await fs.promises.unlink(oldFile);
      await fs.promises.rmdir(uploadPath).catch(() => {});
    }

    await fs.promises.mkdir(uploadPath, { recursive: true });
    await fs.promises.rename(req.file.path, destFile);

    const relativeURL = `images/productImages/${productID}/${req.file.originalname}`;
    await db.query('UPDATE products SET imageURL = ? WHERE productID = ?', [relativeURL, productID]);

    sendJson(res, { result: true, message: 'Product with Image has been added/edited..!', productID });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database or File Error; Unable to edit Product' });
  }
});

app.post('/groceryStore/submitOrder', async (req, res) => {
  const { customerPhone, customerEmail, encodedData, serveType, serveTime } = req.body;
  const customerAddress = req.body.customerAddress || null;
  if (!customerPhone || !customerEmail || !encodedData || !serveType || !serveTime)
    return sendJson(res, { result: false, message: 'Missing required order fields' });

  let decodedData;
  try { decodedData = JSON.parse(encodedData); }
  catch (e) { return sendJson(res, { result: false, message: 'Invalid encodedData JSON' }); }

  let totalValue = 0.00;
  decodedData.forEach((entry) => {
    totalValue += parseFloat(entry.itemValue) * parseInt(entry.itemCount, 10);
  });

  const parsed = new Date(serveTime);
  if (isNaN(parsed.getTime()))
    return sendJson(res, { result: false, message: 'Invalid serveTime format' });

  const dateWithTime = parsed.toISOString().slice(0, 19).replace('T', ' ');
  const orderSql = `INSERT INTO orders (customerPhone, customerAddress, customerEmail, totalValue, serveType, serveTime) VALUES (?, ?, ?, ?, ?, ?)`;

  try {
    const [result] = await db.query(orderSql, [customerPhone, customerAddress, customerEmail, totalValue, serveType, dateWithTime]);
    const insertedOrderID = result.insertId;

    if (decodedData.length === 0)
      return sendJson(res, { result: true, message: 'Order placed successfully!' });

    const itemSql = 'INSERT INTO orderedProducts (orderid, productID, quantity) VALUES (?, ?, ?)';
    await Promise.all(decodedData.map(entry =>
      db.query(itemSql, [insertedOrderID, entry.itemID, entry.itemCount])
    ));

    sendJson(res, { result: true, message: 'Order placed successfully!' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error..!', error: err });
  }
});

app.get('/groceryStore/getOrders', async (req, res) => {
  const sql = `
    SELECT 
        o.orderID,
        c.customerName,
        o.customerPhone,
        o.customerAddress,
        o.customerEmail,
        o.totalValue,
        o.serveType,
        DATE_FORMAT(o.createdOn, '%Y-%m-%d') AS dateOrdered,
        DATE_FORMAT(o.serveTime, '%Y-%m-%d') AS serveDate,
        DATE_FORMAT(o.serveTime, '%H:%i') AS serveTime,
        TIME(o.createdOn)                 AS arrivedAt,
        o.status,
        COUNT(op.entryid)                 AS itemsCount
    FROM orders o
    INNER JOIN customers c  ON c.customerEmail = o.customerEmail
    INNER JOIN orderedProducts op ON op.orderid = o.orderID
    GROUP BY
        o.orderID, c.customerName, o.customerPhone, o.customerAddress,
        o.customerEmail, o.totalValue, o.serveType, o.serveTime, o.createdOn, o.status
    ORDER BY o.createdOn DESC`;
  try {
    const [rows] = await db.query(sql);
    sendJson(res, rows);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getMyOrders', async (req, res) => {
  const { customerEmail } = req.query;
  if (!customerEmail)
    return sendJson(res, { result: false, message: 'Missing required query param: customerEmail' });

  const sql = `
    SELECT 
      o.orderID,
      o.customerPhone,
      o.customerAddress,
      o.customerEmail,
      o.totalValue,
      o.serveType,
      DATE_FORMAT(o.createdOn, '%m-%d') AS orderedDate,
      DATE_FORMAT(o.serveTime, '%H:%i') AS serveTime,
      TIME(o.createdOn)                 AS arrivedAt,
      o.status,
      COUNT(op.entryid)                 AS itemsCount
    FROM orders o
    INNER JOIN orderedProducts op ON op.orderid = o.orderID
    WHERE o.customerEmail = ?
    GROUP BY o.orderID
    ORDER BY o.createdOn DESC`;

  try {
    const [rows] = await db.query(sql, [customerEmail]);
    sendJson(res, rows);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleOrderForCustomer', async (req, res) => {
  const { orderID } = req.query;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required query param: orderID' });

  const orderSql = `
    SELECT o.customerPhone, o.customerAddress, o.customerEmail, o.totalValue, o.serveType, o.status, DATE_FORMAT(o.createdOn, '%m-%d') AS orderedDate
    FROM orders o
    WHERE o.orderID = ?`;

  try {
    const [orders] = await db.query(orderSql, [orderID]);
    const order = orders[0] || null;
    if (!order) return sendJson(res, null);

    const productsSql = `
      SELECT p.productID, p.productName, p.imageURL, p.description, p.unitPrice, op.quantity
      FROM orderedProducts op
      JOIN products p ON p.productID = op.productID
      WHERE op.orderid = ?`;

    const assignmentsSql = `SELECT a.assignmentID, a.driverID, d.driverName, a.status, DATE_FORMAT(a.awaitedSince, '%H:%i:%s') AS awaitedSince, DATE_FORMAT(a.acceptedOrRejectedAt, '%H:%i:%s') AS acceptedOrRejected, DATE_FORMAT(a.pickedOrWithdrawnAt, '%H:%i:%s') AS pickedOrWithdrawn, DATE_FORMAT(a.deliveredOrReturnedAt, '%H:%i:%s') AS deliveredOrReturned FROM assignments a JOIN drivers d ON d.driverID = a.driverID WHERE a.orderID = ? AND a.status='Delivered'`;
    const [[products], [assignments]] = await Promise.all([
      db.query(productsSql, [orderID]),
      db.query(assignmentsSql, [orderID]),
    ]);
    order.listedProducts = products;
    order.assignment = assignments[0];
    sendJson(res, order);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleOrderForMerchant', async (req, res) => {
  const { orderID } = req.query;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required query param: orderID' });
  const orderSql = `
    SELECT o.customerPhone, o.customerAddress, o.customerEmail, o.totalValue, o.serveType, o.status, DATE_FORMAT(o.createdOn, '%m-%d') AS orderedDate
    FROM orders o
    WHERE o.orderID = ?`;
  try {
    const [orders] = await db.query(orderSql, [orderID]);
    const order = orders[0] || null;
    if (!order) return sendJson(res, null);
    const productsSql = `
      SELECT p.productID, p.productName, p.imageURL, p.description, p.unitPrice, op.quantity
      FROM orderedProducts op
      JOIN products p ON p.productID = op.productID
      WHERE op.orderid = ?`;
    const assignmentsSql = `SELECT a.assignmentID, a.driverID, d.driverName, a.status, DATE_FORMAT(a.awaitedSince, '%H:%i:%s') AS awaitedSince, DATE_FORMAT(a.acceptedOrRejectedAt, '%H:%i:%s') AS acceptedOrRejected, DATE_FORMAT(a.pickedOrWithdrawnAt, '%H:%i:%s') AS pickedOrWithdrawn, DATE_FORMAT(a.deliveredOrReturnedAt, '%H:%i:%s') AS deliveredOrReturned FROM assignments a JOIN drivers d ON d.driverID = a.driverID WHERE a.orderID = ?`;
    const [[products], [assignments]] = await Promise.all([
      db.query(productsSql, [orderID]),
      db.query(assignmentsSql, [orderID]),
    ]);
    order.listedProducts = products;
    order.assignments = assignments;
    sendJson(res, order);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleOrderForDriver', async (req, res) => {
  const { orderID } = req.query;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required query param: orderID' });

  const orderSql = `
    SELECT o.customerPhone, o.customerAddress, o.customerEmail, o.totalValue, o.serveType, o.status, DATE_FORMAT(o.createdOn, '%m-%d') AS orderedDate
    FROM orders o
    WHERE o.orderID = ?`;

  try {
    const [orders] = await db.query(orderSql, [orderID]);
    const order = orders[0] || null;
    if (!order) return sendJson(res, null);

    const productsSql = `
      SELECT p.productID, p.productName, p.imageURL, p.description, p.unitPrice, op.quantity
      FROM orderedProducts op
      JOIN products p ON p.productID = op.productID
      WHERE op.orderid = ?`;

    const [products] = await db.query(productsSql, [orderID]);
    order.listedProducts = products;
    sendJson(res, order);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.get('/groceryStore/getSingleOrder', async (req, res) => {
  const { orderID } = req.query;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required query param: orderID' });

  const orderSql = `
    SELECT o.customerPhone, o.customerAddress, o.customerEmail, o.totalValue, o.serveType, o.status, DATE_FORMAT(o.createdOn, '%m-%d') AS orderedDate
    FROM orders o
    WHERE o.orderID = ?`;

  try {
    const [orders] = await db.query(orderSql, [orderID]);
    const order = orders[0] || null;
    if (!order) return sendJson(res, null);

    const productsSql = `
      SELECT p.productID, p.productName, p.imageURL, p.description, p.unitPrice, op.quantity
      FROM orderedProducts op
      JOIN products p ON p.productID = op.productID
      WHERE op.orderid = ?`;

    const [products] = await db.query(productsSql, [orderID]);
    order.listedProducts = products;
    sendJson(res, order);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/responseOrder', async (req, res) => {
  const { orderID, response: action } = req.body;
  if (!orderID || !action)
    return sendJson(res, { result: false, message: 'Missing required fields: orderID, response' });

  try {
    await db.query('UPDATE orders SET status = ? WHERE orderID = ?', [action, orderID]);

    const messages = {
      Accepted : 'Done; Please prepare the items as soon as possible!',
      Ready    : 'Done; A notification has been sent to Customer!',
      Received : 'Thanks! The merchant has been notified!',
      Declined : 'Order declined; Customer has been notified!',
      Cancelled: 'Order cancelled; The merchant has been notified!',
    };
    sendJson(res, { result: true, message: messages[action] || 'Status updated.' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});

app.post('/groceryStore/cancelOrder', async (req, res) => {
  const { orderID } = req.body;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required field: orderID' });

  try {
    await db.query("UPDATE orders SET status = 'Cancelled' WHERE orderID = ?", [orderID]);
    sendJson(res, { result: true, message: 'Order has been cancelled successfully..!' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error! Please try again..!' });
  }
});


app.post('/groceryStore/receivedOrder', async (req, res) => {
  const { orderID } = req.body;
  if (!orderID)
    return sendJson(res, { result: false, message: 'Missing required field: orderID' });

  try {
    await db.query("UPDATE orders SET status = 'Received' WHERE orderID = ?", [orderID]);
    sendJson(res, { result: true, message: 'Order marked as received successfully..!' });
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error! Please try again..!' });
  }
});

//available drivers for assignment
app.get('/groceryStore/availableDrivers', async (req, res) => {
  const { orderID } = req.query;

  if (!orderID) {
    return res.status(400).json({ error: 'orderID is required' });
  }

  try {
    const [drivers] = await db.query(
  `SELECT d.driverID, d.driverName
   FROM drivers d
   WHERE d.driverID NOT IN (
     SELECT a.driverID
     FROM assignments a
     WHERE a.status IN ('New', 'Accepted')
   )
   AND d.driverID NOT IN (
     SELECT a.driverID
     FROM assignments a
     WHERE a.orderID = ? AND a.status = 'Denied'
   )`,
  [orderID]
);

    return res.status(200).json({ success: true, drivers });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

//all drivers for admin
app.get('/groceryStore/allDrivers', async (req, res) => {
  try {
    const [drivers] = await db.query(
      `SELECT 
         d.driverID,
         d.driverName,
         COUNT(a.assignmentID) AS totalAssignments,
         SUM(CASE WHEN a.status = 'Delivered' THEN 1 ELSE 0 END) AS delivered,
         SUM(CASE WHEN a.status = 'Withdrawn' THEN 1 ELSE 0 END) AS withdrawn,
         SUM(CASE WHEN a.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected,
         SUM(CASE WHEN a.status = 'Returned' THEN 1 ELSE 0 END) AS returned
       FROM drivers d
       LEFT JOIN assignments a ON d.driverID = a.driverID
       GROUP BY d.driverID, d.driverName`,
      []
    );
    return res.status(200).json({ success: true, drivers });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/groceryStore/assignmentsForDriver', async (req, res) => {
  const { driverID } = req.query;

  try {
    const [rows] = await db.query(
      `SELECT 
        a.assignmentID,
        a.status,
        DATE_FORMAT(a.awaitedSince, '%H:%i:%s') AS awaitedSince,
        DATE_FORMAT(a.acceptedOrRejectedAt, '%H:%i:%s') AS acceptedOrRejected,
        DATE_FORMAT(a.pickedOrWithdrawnAt, '%H:%i:%s') AS pickedOrWithdrawn,
        DATE_FORMAT(a.deliveredOrReturnedAt, '%H:%i:%s') AS deliveredOrReturned,
        o.orderID,
        c.customerName,
        o.customerPhone,
        o.customerAddress,
        o.serveTime,
        COUNT(op.entryid) AS numberOfProducts
      FROM assignments a
      JOIN orders o ON a.orderID = o.orderID
      JOIN orderedProducts op ON o.orderID = op.orderid
      JOIN customers c ON c.customerEmail = o.customerEmail
      WHERE a.driverID = ?
      GROUP BY 
        a.assignmentID,
        o.orderID,
        c.customerName,
        o.customerPhone,
        o.customerAddress,
        o.serveTime`,
      [driverID]
    );
    res.status(200).json({ assignments: rows });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

app.post('/groceryStore/assignDriverToOrder', async (req, res) => {
  const { driverID, orderID } = req.body;
  if (!orderID || !driverID)
    return sendJson(res, { result: false, message: 'Missing required field(s)' });

  try {
    await db.query("INSERT INTO assignments (driverID,orderID,status) VALUES (?,?,'New')", [driverID, orderID]);
    // Only reached if INSERT succeeded
    await db.query("UPDATE orders SET status='Assigned' WHERE orderID=?", [orderID]);
    // Only reached if UPDATE also succeeded
    sendJson(res, { result: true, message: 'Driver has been assigned!' });

  } catch (err) {
    sendJson(res, { result: false, message: err.message });
  }
});

app.post('/groceryStore/responseAssignment', async (req, res) => {
  const { response, assignmentID, orderID } = req.body;
  if (!response || !assignmentID || !orderID)
    return sendJson(res, { result: false, message: 'Missing required field(s)' });

  try {
    if (response==="Accepted") {
      await db.query("UPDATE assignments SET status = 'Accepted', acceptedOrRejectedAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'Await' WHERE orderID = ?", [orderID]);
    }
    else if (response==="Picked") {
      await db.query("UPDATE assignments SET status = 'Picked', pickedOrWithdrawnAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'Dispatched' WHERE orderID = ?", [orderID]);
    }
    else if (response==="Delivered") {
      await db.query("UPDATE assignments SET status = 'Delivered', deliveredOrReturnedAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'Delivered' WHERE orderID = ?", [orderID]);
    }
    else if (response==="Returned") {
      await db.query("UPDATE assignments SET status = 'Returned', deliveredOrReturnedAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'New' WHERE orderID = ?", [orderID]);
    }
    else if (response==="Withdrawn") {
      await db.query("UPDATE assignments SET status = 'Withdrawn',pickedOrWithdrawnAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'New' WHERE orderID = ?", [orderID]);
    }
    else{
      await db.query("UPDATE assignments SET status = 'Rejected', acceptedOrRejectedAt=NOW() WHERE assignmentID = ?", [assignmentID]);
      await db.query("UPDATE orders SET status = 'New' WHERE orderID = ?", [orderID]);
    }
    sendJson(res, { result: true, message: 'Responded!' });
  } catch (err) {
    sendJson(res, { result: false, message: err.message });
  }
});

app.get('/groceryStore/getSingleDriverForMerchant', async (req, res) => {
  const { driverID } = req.query;
  if (!driverID)
    return sendJson(res, { result: false, message: 'Missing required query param: driverID' });

  const driverSql = `SELECT d.driverID, d.driverName, d.driverEmail, JSON_ARRAYAGG(JSON_OBJECT('assignmentID', a.assignmentID, 'orderID', a.orderID, 'status', a.status)) AS assignments
    FROM drivers d LEFT JOIN assignments a ON d.driverID = a.driverID WHERE d.driverID = ? GROUP BY d.driverID, d.driverName, d.driverEmail`;

  try {
    const [rows] = await db.execute(driverSql, [driverID]);
    if (!rows.length)
      return sendJson(res, { result: false, message: 'Driver not found' });
    const row = rows[0];
    const driverData = {
      driverID: row.driverID,
      driverName: row.driverName,
      driverEmail: row.driverEmail,
      assignments: row.assignments
        ? (typeof row.assignments === 'string' ? JSON.parse(row.assignments) : row.assignments).filter(a => a.assignmentID !== null)
        : []
    };
    sendJson(res, driverData);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
});


app.get('/groceryStore/getDriverData', async (req, res) => {
  const { driverID } = req.query;
  if (!driverID)
    return sendJson(res, { result: false, message: 'Missing required query param: driverID' });

  const driverSql = `SELECT JSON_ARRAYAGG(JSON_OBJECT('preferredTime',DATE_FORMAT(o.serveTime, '%Y-%m-%d %H:%i:%s'), 'assignmentID', a.assignmentID, 'orderID', a.orderID, 'status', a.status, 'awaitedSince', DATE_FORMAT(a.awaitedSince, '%Y-%m-%d %H:%i:%s'), 'acceptedOrRejectedAt', DATE_FORMAT(a.acceptedOrRejectedAt, '%Y-%m-%d %H:%i:%s'), 'pickedOrWithdrawnAt', DATE_FORMAT(a.pickedOrWithdrawnAt, '%Y-%m-%d %H:%i:%s'), 'deliveredOrReturnedAt', DATE_FORMAT(a.deliveredOrReturnedAt, '%Y-%m-%d %H:%i:%s'))) AS assignments
    FROM drivers d LEFT JOIN assignments a ON d.driverID = a.driverID JOIN orders o ON o.orderID = a.orderID WHERE d.driverID = ? GROUP BY d.driverID, d.driverName, d.driverEmail`;

  try {
    const [rows] = await db.execute(driverSql, [driverID]);
    if (!rows.length)
      return sendJson(res, { result: false, message: 'Driver not found' });
    const row = rows[0];
    const driverData = {
      assignments: row.assignments
        ? (typeof row.assignments === 'string' ? JSON.parse(row.assignments) : row.assignments).filter(a => a.assignmentID !== null)
        : []
    };
    sendJson(res, driverData);
  } catch (err) {
    sendJson(res, { result: false, message: 'Database Error' });
  }
}); 

// ================================================================
//  ERROR HANDLING MIDDLEWARE
// ================================================================
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ result: false, message: 'Internal Server Error' });
});
