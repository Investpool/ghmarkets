import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./src/routes/auth.js";
import productRoutes from "./src/routes/Products.js";
import newsRoutes from "./src/routes/News.js"; 
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();

app.use(cors());

app.use(express.json({ limit: "10mb" }));
app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);
app.use("/api/news", newsRoutes);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "../frontend");

app.use(express.static(frontendPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.log("❌ MongoDB Error:", err.message);
  });

