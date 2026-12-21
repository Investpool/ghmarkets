import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  oldPrice: Number,
  category: { type: String, required: true },
  description: String,
  images: [String],
  stock: { type: Number, default: 1 },
  region: { type: String, required: true },
  district: String,
  community: String,
  approved: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model("Product", productSchema);

