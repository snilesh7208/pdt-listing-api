const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

/*
  GET /api/products
  Query params supported:
    search       - text search on name
    category     - exact match category
    minPrice     - number
    maxPrice     - number
    sort         - e.g. price or -price or name or -name
    page         - number (default 1)
    limit        - number of items per page (default 10)
*/
router.get("/", async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Search by name (case-insensitive)
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Pagination
    const pageNumber = Number(page) || 1;
    const pageLimit = Number(limit) || 10;
    const skip = (pageNumber - 1) * pageLimit;

    // Sorting
    let sortOption = {};
    if (sort) {
      // Accept comma separated fields, convert to space-separated for mongoose
      // Example: sort=price,-name
      sortOption = sort.split(",").join(" ");
    }

    // Fetch products
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(pageLimit);

    // Total count for this query
    const total = await Product.countDocuments(query);

    res.json({
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageLimit),
      products,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
