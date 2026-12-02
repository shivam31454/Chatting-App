const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Chat = require("../models/chatsModel");
const User = require("../models/userModel");

// ACCESS A PARTICULAR CHAT
const accessChat = asyncHandler(async (req, res) => {
  const { userId, chatName } = req.body;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Valid userId is required" });
  }

  if (String(userId) === String(req.user._id)) {
    return res.status(400).json({ message: "Cannot create a chat with yourself" });
  }

  const targetUser = await User.findById(userId).select("_id name");
  if (!targetUser) {
    return res.status(404).json({ message: "User not found" });
  }

  let isChat = await Chat.find({
    isGroupChat: false,
    $and: [
      { users: { $elemMatch: { $eq: req.user._id } } },
      { users: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate("users", "-password")
    .populate("latestMessage");

  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name pic email",
  });

  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {
    const chatData = {
      chatName:
        typeof chatName === "string" && chatName.trim()
          ? chatName.trim()
          : targetUser.name || "sender",
      isGroupChat: false,
      users: [req.user._id, userId],
    };
    const createdChat = await Chat.create(chatData);
    const fullChat = await Chat.findOne({ _id: createdChat._id })
      .populate("users", "-password")
      .populate("latestMessage");
    res.status(200).send(fullChat);
  }
});

// FETCH ALL CHATS //
const fetchChats = asyncHandler(async (req, res) => {
  let result = await Chat.find({
    isGroupChat: false,
    users: { $elemMatch: { $eq: req.user._id } },
  })
    .populate("users", "-password")
    .populate("latestMessage")
    .populate("groupAdmin", "-password")
    .sort({ updatedAt: -1 });

  result = await User.populate(result, {
    path: "latestMessage.sender",
    select: "name pic email",
  });

  res.status(200).send(result);
});

// CREATE A GROUP //
const createGroupChat = asyncHandler(async (req, res) => {
  if (typeof req.body.name !== "string" || !req.body.name.trim() || !req.body.users) {
    return res.status(400).send({ message: "Please fill all the fields" });
  }

  const rawUsers = Array.isArray(req.body.users) ? req.body.users : [];
  const uniqueOtherIds = [
    ...new Set(
      rawUsers
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => String(id))
        .filter((id) => id !== String(req.user._id))
    ),
  ];

  if (uniqueOtherIds.length < 2) {
    return res
      .status(400)
      .send({ message: "At least 3 unique users required to create a group" });
  }

  const groupUsers = [...uniqueOtherIds, req.user._id];

  const groupChat = await Chat.create({
    chatName: req.body.name.trim(),
    isGroupChat: true,
    users: groupUsers,
    groupAdmin: req.user._id,
  });

  const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
    .populate("users", "-password")
    .populate("groupAdmin", "-password");
  res.status(200).send(fullGroupChat);
});

// FETCH ALL GROUPS //
const fetchGroups = asyncHandler(async (req, res) => {
  let result = await Chat.find({
    isGroupChat: true,
    users: { $elemMatch: { $eq: req.user._id } },
  })
    .populate("users", "-password")
    .populate("latestMessage")
    .populate("groupAdmin", "-password")
    .sort({ updatedAt: -1 });

  result = await User.populate(result, {
    path: "latestMessage.sender",
    select: "name pic email",
  });

  res.status(200).send(result);
});

// RENAME A GROUP-CHAT (GROUP ADMIN ONLY) //
const renameGroupChat = asyncHandler(async (req, res) => {
  const { chatId, chatName } = req.body;
  if (
    !chatId ||
    !mongoose.Types.ObjectId.isValid(chatId) ||
    typeof chatName !== "string" ||
    !chatName.trim()
  ) {
    return res
      .status(400)
      .send({ message: "Valid chatId and chatName are required" });
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).send({ message: "Chat not found" });
  }
  if (!chat.isGroupChat) {
    return res.status(400).send({ message: "Only group chats can be renamed" });
  }
  if (String(chat.groupAdmin) !== String(req.user._id)) {
    return res
      .status(403)
      .send({ message: "Only group admin can rename the group" });
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { chatName: chatName.trim() },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(updatedChat);
});

// ADD TO GROUP (GROUP ADMIN ONLY)
const addToGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;
  if (
    !chatId ||
    !userId ||
    !mongoose.Types.ObjectId.isValid(chatId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    return res
      .status(400)
      .send({ message: "Valid chatId and userId are required" });
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).send({ message: "No chat found" });
  }
  if (!chat.isGroupChat) {
    return res.status(400).send({ message: "Cannot add members to a 1-on-1 chat" });
  }
  if (String(chat.groupAdmin) !== String(req.user._id)) {
    return res.status(403).send({ message: "Only group admin can add members" });
  }

  const targetUser = await User.findById(userId).select("_id");
  if (!targetUser) {
    return res.status(404).send({ message: "User not found" });
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $addToSet: { users: userId } },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(updatedChat);
});

// REMOVE FROM GROUP (GROUP ADMIN OR SELF LEAVE)
const removeFromGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;
  if (
    !chatId ||
    !userId ||
    !mongoose.Types.ObjectId.isValid(chatId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    return res
      .status(400)
      .send({ message: "Valid chatId and userId are required" });
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).send({ message: "No chat found" });
  }
  if (!chat.isGroupChat) {
    return res
      .status(400)
      .send({ message: "Cannot remove members from a 1-on-1 chat" });
  }

  const isAdmin = String(chat.groupAdmin) === String(req.user._id);
  const isSelf = String(userId) === String(req.user._id);
  if (!isAdmin && !isSelf) {
    return res
      .status(403)
      .send({ message: "Only group admin can remove other members" });
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $pull: { users: userId } },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(updatedChat);
});

module.exports = {
  accessChat,
  fetchChats,
  fetchGroups,
  createGroupChat,
  renameGroupChat,
  addToGroup,
  removeFromGroup,
};
