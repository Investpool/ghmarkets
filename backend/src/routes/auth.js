import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// ================= REGISTER =================
// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, phone, email, password, role, region, district, community } = req.body;

    // 1. Check required fields - Region, Community, Phone are must
    if (!name || !phone || !password || !region || !community) {
      return res.status(400).json({
        message: "Name, Phone, Password, Region and Community are required" 
      });
    }

    // 2. Clean phone - remove spaces
    const cleanPhone = phone.replace(/\s/g, "");

    // 3. Check if phone already exists
    const existingUser = await User.findOne({ phone: cleanPhone });
    if (existingUser) {
      return res.status(400).json({ message: "This phone number is already registered. Please login." });
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create user - role defaults to buyer if not sent
    const user = await User.create({
      name: name.trim(),
      phone: cleanPhone,
      email: email ? email.trim().toLowerCase() : "",
      password: hashedPassword,
      role: role || "buyer", // "seller" or "buyer"
      region: region.trim(),
      district: district ? district.trim() : "",
      community: community.trim(),
    });

    // 6. Create token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        region: user.region,
        district: user.district,
        community: user.community,
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ================= LOGIN =================
// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: "Phone and password are required" });
    }

    const cleanPhone = phone.replace(/\s/g, "");
    const user = await User.findOne({ phone: cleanPhone });
    if (!user) {
      return res.status(400).json({ message: "User not found. Please register." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        region: user.region,
        district: user.district,
        community: user.community,
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;

