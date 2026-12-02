const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const User = require("../models/userModel");
const generateToken = require("../configs/generateToken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidPicUrl = (pic) => {
  if (typeof pic !== "string") return false;
  const trimmed = pic.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/api/upload/")
  );
};

const isStrongPassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  /[0-9]/.test(password) &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password);

// REGISTER USER
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, pic } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({ message: "Please enter all the fields" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return res.status(400).json({ message: "Please enter a valid email address" });
  }

  if (!isStrongPassword(password)) {
    return res.status(400).json({
      message:
        "Password must be at least 8 characters and include uppercase, lowercase, and a number",
    });
  }

  if (pic !== undefined && !isValidPicUrl(pic)) {
    return res.status(400).json({ message: "Invalid profile picture URL" });
  }

  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) {
    return res
      .status(400)
      .json({ message: "Email already registered, Login instead..." });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    ...(pic ? { pic: pic.trim() } : {}),
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      pic: user.pic,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: "Failed to register, Try again." });
  }
});

// LOGIN USER
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: "Please enter email and password" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && (await user.matchPassword(password))) {
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      pic: user.pic,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
});

// GET SPECIFIC USERS //
const allUsers = asyncHandler(async (req, res) => {
  const rawSearch = req.query.search;
  let keyword = {};

  if (typeof rawSearch === "string" && rawSearch.trim().length > 0) {
    const safeSearch = escapeRegex(rawSearch.trim().slice(0, 100));
    keyword = {
      $or: [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ],
    };
  }

  const users = await User.find(keyword)
    .find({ _id: { $ne: req.user._id } })
    .select("-password")
    .limit(50);

  res.send(users);
});

// UPDATE USER PROFILE //
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, pic, currentPassword, newPassword } = req.body;

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name cannot be empty" });
    }
    if (name.trim().length > 80) {
      return res.status(400).json({ message: "Name cannot exceed 80 characters" });
    }
    user.name = name.trim();
  }

  if (pic !== undefined) {
    if (!isValidPicUrl(pic)) {
      return res.status(400).json({ message: "Invalid profile picture URL" });
    }
    user.pic = pic.trim();
  }

  if (newPassword !== undefined && newPassword !== "") {
    if (typeof currentPassword !== "string" || !currentPassword) {
      return res
        .status(400)
        .json({ message: "Current password is required to set a new password" });
    }
    const match = await user.matchPassword(currentPassword);
    if (!match) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message:
          "New password must be at least 8 characters and include uppercase, lowercase, and a number",
      });
    }
    user.password = newPassword;
  }

  const updatedUser = await user.save();

  res.status(200).json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    pic: updatedUser.pic,
    token: generateToken(updatedUser._id),
  });
});

module.exports = { registerUser, authUser, allUsers, updateProfile };
