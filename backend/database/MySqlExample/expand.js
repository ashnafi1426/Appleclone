const mysql = require("mysql");
const express = require("express");
var cors = require("cors");
const body_parser = require("body-parser");

var app = express();
app.use(cors());
app.use(body_parser.json());
app.use(body_parser.urlencoded({ extended: true }));

// FIXED: Use the correct username that has access to the database
var mysqlConnection = mysql.createConnection({
  user: "health", // Changed from 'selam' to 'health' based on your error
  password: "123",
  host: "localhost",
  database: "123", // Make sure this database exists
});

mysqlConnection.connect((err) => {
  if (err) {
    console.log("MySQL Connection Error:", err);
    return;
  }
  console.log("Connected to MySQL");
});

// Install: Create the tables with FIXED SQL syntax (no JavaScript comments)
app.get("/install", (req, res) => {
  // First, drop existing tables if they exist
  const dropTables = `
    DROP TABLE IF EXISTS ProductPrice;
    DROP TABLE IF EXISTS ProductDescription;
    DROP TABLE IF EXISTS Products;
  `;

  mysqlConnection.query(dropTables, (err) => {
    if (err) {
      console.log("Drop tables error:", err);
      return res.status(500).json({ error: err.message });
    }

    console.log("Old tables dropped successfully");

    // Now create new tables with correct schema
    let createProducts = `CREATE TABLE Products(
      product_id int auto_increment,
      product_url varchar(255) not null,
      product_name varchar(255) not null,
      PRIMARY KEY (product_id)
    )`;

    let createProductDescription = `CREATE TABLE ProductDescription(
      description_id int auto_increment,
      product_id int(11) not null,
      product_brief_description varchar(255) not null,
      product_description TEXT not null,
      product_img varchar(255) not null,
      product_link varchar(255) not null,
      PRIMARY KEY (description_id),
      FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )`;

    let createProductPrice = `CREATE TABLE ProductPrice(
      price_id int auto_increment,
      product_id int(11) not null,    
      starting_price varchar(255) not null,
      price_range varchar(255) not null,
      PRIMARY KEY (price_id),
      FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )`;

    // Execute queries sequentially
    mysqlConnection.query(createProducts, (err) => {
      if (err) {
        console.log("Products table error:", err);
        return res.status(500).json({ error: err.message });
      }
      console.log("Products table created");
      
      mysqlConnection.query(createProductDescription, (err) => {
        if (err) {
          console.log("ProductDescription table error:", err);
          return res.status(500).json({ error: err.message });
        }
        console.log("ProductDescription table created");
        
        mysqlConnection.query(createProductPrice, (err) => {
          if (err) {
            console.log("ProductPrice table error:", err);
            return res.status(500).json({ error: err.message });
          }
          console.log("ProductPrice table created");
          
          res.json({ message: "Tables created successfully" });
        });
      });
    });
  });
});

// Insert a new product
app.post("/add-product", (req, res) => {
  const {
    product_name,
    product_url,
    product_brief_description,
    product_description,
    product_img,
    product_link,
    starting_price,
    price_range
  } = req.body;

  mysqlConnection.beginTransaction((err) => {
    if (err) {
      console.log("Transaction error:", err);
      return res.status(500).json({ error: "Transaction failed" });
    }

    // Insert into Products table
    const insertProduct = `INSERT INTO Products (product_url, product_name) VALUES (?, ?)`;
    mysqlConnection.query(insertProduct, [product_url, product_name], (err, results) => {
      if (err) {
        return mysqlConnection.rollback(() => {
          console.log("Product insert error:", err);
          res.status(500).json({ error: "Failed to insert product" });
        });
      }

      const productId = results.insertId;

      // Insert into ProductDescription table
      const insertProductDesc = `INSERT INTO ProductDescription (product_id, product_brief_description, product_description, product_img, product_link) VALUES (?, ?, ?, ?, ?)`;
      mysqlConnection.query(insertProductDesc, [
        productId,
        product_brief_description,
        product_description,
        product_img,
        product_link
      ], (err) => {
        if (err) {
          return mysqlConnection.rollback(() => {
            console.log("Product description insert error:", err);
            res.status(500).json({ error: "Failed to insert product description" });
          });
        }

        // Insert into ProductPrice table
        const insertProductPrice = `INSERT INTO ProductPrice (product_id, starting_price, price_range) VALUES (?, ?, ?)`;
        mysqlConnection.query(insertProductPrice, [
          productId,
          starting_price,
          price_range
        ], (err) => {
          if (err) {
            return mysqlConnection.rollback(() => {
              console.log("Product price insert error:", err);
              res.status(500).json({ error: "Failed to insert product price" });
            });
          }

          // Commit transaction
          mysqlConnection.commit((err) => {
            if (err) {
              return mysqlConnection.rollback(() => {
                console.log("Commit error:", err);
                res.status(500).json({ error: "Commit failed" });
              });
            }
            res.json({ message: "Product added successfully", productId });
          });
        });
      });
    });
  });
});

// Get all products
app.get("/iphones", (req, res) => {
  const query = `
    SELECT 
      p.product_id,
      p.product_name,
      p.product_url,
      pd.product_brief_description,
      pd.product_description,
      pd.product_img,
      pd.product_link,
      pp.starting_price,
      pp.price_range
    FROM Products p
    INNER JOIN ProductDescription pd ON p.product_id = pd.product_id
    INNER JOIN ProductPrice pp ON p.product_id = pp.product_id
  `;

  mysqlConnection.query(query, (err, rows) => {
    if (err) {
      console.log("Query error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ products: rows });
  });
});

const PORT = 3009;
app.listen(PORT, (err) => {
  if (err) {
    console.log("Server error:", err);
  } else {
    console.log(`Server listening on port: ${PORT}`);
  }
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  mysqlConnection.end();
  process.exit();
});