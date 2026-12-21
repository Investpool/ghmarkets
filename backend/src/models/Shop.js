import mongoose from "mongoose";

const shopSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  shopName: { type: String, required: true },
  description: String,
  region: { type: String, required: true },
  district: { type: String, required: true },
  community: { type: String, required: true },
  whatsapp: { type: String, required: true },
  verified: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model("Shop", shopSchema);

