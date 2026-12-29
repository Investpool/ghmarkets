import express from "express";
import News from "../models/News.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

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

router.get("/", async (req, res) => {
  const news = await News.find().sort({ createdAt: -1 });
  res.json(news);
});

router.post("/", protect, async (req, res) => {
  const post = await News.create({ ...req.body, author: req.user._id });
  res.status(201).json(post);
});

router.put("/:id", protect, async (req, res) => {
  const post = await News.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  if (String(post.author) !== String(req.user._id))
    return res.status(403).json({ message: "Not your post" });
  post.headline = req.body.headline ?? post.headline;
  post.comment = req.body.comment ?? post.comment;
  await post.save();
  res.json(post);
});

router.delete("/:id", protect, async (req, res) => {
  const post = await News.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  if (String(post.author) !== String(req.user._id))
    return res.status(403).json({ message: "Not your post" });
  await post.deleteOne();
  res.json({ message: "Deleted" });
});

export default router;

