import mongoose from "mongoose";

const newsSchema = new mongoose.Schema(
  {
    fullName: String,
    headline: { type: String, required: true },
    comment: { type: String, required: true },
    community: String,
    district: String,
    date: String,
    media: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export default mongoose.model("News", newsSchema);
