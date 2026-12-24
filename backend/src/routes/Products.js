import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";
import Product from "../models/Products.js";
import User from "../models/User.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token, please login" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id || decoded._id);
    if (!req.user) return res.status(401).json({ message: "User not found" });
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    let image = "";
    if (req.file) image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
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
    res.status(500).json({ message: err.message });
  }
});

router.get("/my", protect, async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json(products);
});

router.get("/", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

export default router;