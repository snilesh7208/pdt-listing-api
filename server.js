const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const Product = require("./models/Product");   // ⭐ IMPORTANT LINE

const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/seed-products", async (req, res) => {
  try {
    await Product.insertMany([
      { name: "iPhone 14", category: "mobile", price: 70000 },
      { name: "Samsung S22", category: "mobile", price: 60000 },
      { name: "HP Laptop", category: "laptop", price: 45000 },
      { name: "Nike Shoes", category: "fashion", price: 3000 }
    ]);

    res.send("Products added successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error seeding products");
  }
});


app.use("/api/products", productRoutes);

// connect to mongo and start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error("MongoDB connection error:", err));
