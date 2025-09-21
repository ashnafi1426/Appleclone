const mysql = require("mysql");
const express = require("express");
const cors = require("cors");
const body_parser = require("body-parser");

const app = express();
app.use(cors());
app.use(body_parser.urlencoded({ extended: true }));
app.use(express.json()); // Enable JSON body parsing

// MySQL connection
const mysqlConnection = mysql.createConnection({
  host: "localhost",
  user: "master",
  password: "master",
  database: "master",
});

mysqlConnection.connect((err) => {
  if (err) console.log("❌ DB Connection Error:", err);
  else console.log("✅ MySQL Connected");
});

// Route to create tables
app.get("/install", (req, res) => {
  const createProducts = `
    CREATE TABLE IF NOT EXISTS Products (
      product_id INT AUTO_INCREMENT PRIMARY KEY,
      product_url VARCHAR(255) NOT NULL,
      product_name VARCHAR(255) NOT NULL
    )`;

  const createProductDescription = `
    CREATE TABLE IF NOT EXISTS ProductDescription (
      description_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      product_brief_description TEXT NOT NULL,
      product_description TEXT NOT NULL, -- allows long text
      product_img VARCHAR(255) NOT NULL,
      product_link VARCHAR(255) NOT NULL,
      FOREIGN KEY (product_id) REFERENCES Products(product_id)
    )`;

  const createProductPrice = `
    CREATE TABLE IF NOT EXISTS ProductPrice (
      price_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      starting_price VARCHAR(255) NOT NULL,
      price_range VARCHAR(255) NOT NULL,
      FOREIGN KEY (product_id) REFERENCES Products(product_id)
    )`;

  mysqlConnection.query(createProducts, (err) => {
    if (err) return res.status(500).send("Failed to create Products table");

    mysqlConnection.query(createProductDescription, (err) => {
      if (err) return res.status(500).send("Failed to create ProductDescription table");

      mysqlConnection.query(createProductPrice, (err) => {
        if (err) return res.status(500).send("Failed to create ProductPrice table");

        res.send("✅ Tables created successfully (with TEXT columns)");
      });
    });
  });
});

// // Route to add a new product
// app.post("/add-product", (req, res) => {
//   const {
//     product_name,
//     product_url,
//     product_brief_description,
//     product_description,
//     product_img,
//     product_link,
//     starting_price,
//     price_range,
//   } = req.body;

//   // Insert into Products table
//   const insertProduct = `INSERT INTO Products (product_url, product_name) VALUES (?, ?)`;
//   mysqlConnection.query(insertProduct, [product_url, product_name], (err, result) => {
//     if (err) {
//       console.error("Error inserting product:", err);
//       return res.status(500).send("Failed to insert product");
//     }

//     const productId = result.insertId;

//     // Insert into ProductDescription table
//     const insertDescription = `
//       INSERT INTO ProductDescription (product_id, product_brief_description, product_description, product_img, product_link)
//       VALUES (?, ?, ?, ?, ?)`;
//     mysqlConnection.query(
//       insertDescription,
//       [productId, product_brief_description, product_description, product_img, product_link],
//       (err) => {
//         if (err) {
//           console.error("Error inserting product description:", err);
//           return res.status(500).send("Failed to insert product description");
//         }

//         // Insert into ProductPrice table
//         const insertPrice = `
//           INSERT INTO ProductPrice (product_id, starting_price, price_range)
//           VALUES (?, ?, ?)`;
//         mysqlConnection.query(
//           insertPrice,
//           [productId, starting_price, price_range],
//           (err) => {
//             if (err) {
//               console.error("Error inserting product price:", err);
//               return res.status(500).send("Failed to insert product price");
//             }

//             // Success
//             res.send({ message: "✅ Product inserted successfully", product_id: productId });
//           }
//         );
//       }
//     );
//   });
// });

// // Route to fetch all products
// app.get("/iphones", (req, res) => {
//   const query = `
//     SELECT * FROM Products
//     INNER JOIN ProductDescription ON Products.product_id = ProductDescription.product_id
//     INNER JOIN ProductPrice ON Products.product_id = ProductPrice.product_id
//   `;

//   mysqlConnection.query(query, (err, rows) => {
//     if (err) {
//       console.error("Error fetching products:", err);
//       return res.status(500).send("Error fetching products");
//     }

//     res.json({ products: rows });
//   });
// });

// Start server
app.listen(3004, () => {
  console.log("🚀 Server is running on http://localhost:3003");
});
