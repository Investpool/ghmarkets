import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  title: String,
  price: { type: Number, required: true },
  category: String,
  description: String,
  stock: { type: Number, default: 1 },
  image: String,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  sellerName: String,
  phone: String,
  region: String,
  district: String,
  community: String,
  featured: { type: Boolean, default: false },
featuredUntil: Date,
featuredRef: String,
}, { timestamps: true });

export default mongoose.model("Product", productSchema);