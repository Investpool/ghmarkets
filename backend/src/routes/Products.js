import express from "express";
import Product from "../models/Products.js";
import multer from "multer";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { v2 as cloudinary } from "cloudinary";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ message: "User not found" });
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

async function uploadToCloudinary(file) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "ghmarkets" },
      (err, result) => err ? reject(err) : resolve(result.secure_url)
    );
    stream.end(file.buffer);
  });
}

// CREATE product
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    let image = "";
    if (req.file) {
      image = await uploadToCloudinary(req.file);
    }

    const product = await Product.create({
      name: req.body.name,
      title: req.body.name,
      price: Number(req.body.price),
      category: req.body.category,
      description: req.body.description,
      stock: Number(req.body.stock) || 1,
      image,
      seller: req.user._id,
      sellerName: req.user.name,
      phone: req.user.phone,
      region: req.user.region,
      district: req.user.district,
      community: req.user.community,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("Create product error:", err);
    res.status(500).json({ message: err.message });
  }
});

// GET my products - must be before /:id
router.get("/my", protect, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name phone region community")
      .sort({ featured: -1, createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET one product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
  .populate("seller", "name phone region community");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE product
router.put("/:id", protect, upload.single("image"), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your product" });
    }

    if (req.file) product.image = await uploadToCloudinary(req.file);
    if (req.body.name) { product.name = req.body.name; product.title = req.body.name; }
    if (req.body.price) product.price = Number(req.body.price);
    if (req.body.category) product.category = req.body.category;
    if (req.body.description) product.description = req.body.description;
    if (req.body.stock) product.stock = Number(req.body.stock);

    await product.save();
    res.json(product);
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ message: err.message });
  }
});

// DELETE product
router.delete("/:id", protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your product" });
    }
    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// FEATURE product after Paystack payment
router.patch("/:id/feature", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    product.featured = true;
    product.featuredUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    product.featuredRef = req.body.reference || "";
    await product.save();
    res.json({ message: "Product featured for 7 days", product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;