import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import authRoutes from "./src/routes/auth.js";
import { fileURLToPath } from "url";




dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../frontend")));

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("GHMarkets MongoDB Connected");
  } catch (err) {
    console.log("MongoDB Error:", err.message);
  }
}
connectDB();

app.get("/api/health", (req, res) => {
  res.json({ message: "GHMarkets Backend Live" });
});

// Placeholder routes - we add real ones next
app.get("/api/products", (req, res) => {
  res.json([]);
});
// Real Auth - Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // For now, just save to MongoDB as a simple collection
    const db = mongoose.connection.db;
    const existing = await db.collection("users").findOne({ email });
    if (existing) return res.status(400).json({ message: "User already exists" });
    await db.collection("users").insertOne({ name, email, password, createdAt: new Date() });
    res.json({ message: "User created", user: { name, email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Real Auth - Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = mongoose.connection.db;
    const user = await db.collection("users").findOne({ email, password });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });
    res.json({ message: "Login success", user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.use("api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`GHMarkets LIVE ON ${PORT}`);
});

