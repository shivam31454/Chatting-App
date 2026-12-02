const AsyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Message = require("../models/messagesModel");
const Chat = require("../models/chatsModel");
const User = require("../models/userModel");

// CONTROLLER FOR SENDING A MESSAGE //
const createMessage = AsyncHandler(async (req, res) => {
  const { chatId, content, messageType, mediaName, replyTo } = req.body;

  if (
    !chatId ||
    !mongoose.Types.ObjectId.isValid(chatId) ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return res
      .status(400)
      .send({ message: "Valid chatId and non-empty content are required" });
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).send({ message: "Chat not found" });
  }

  const isMember = chat.users.some(
    (u) => String(u) === String(req.user._id)
  );
  if (!isMember) {
    return res
      .status(403)
      .send({ message: "Not authorized to send messages to this chat" });
  }

  let validReplyId = null;
  if (replyTo) {
    if (!mongoose.Types.ObjectId.isValid(replyTo)) {
      return res.status(400).send({ message: "Invalid replyTo message ID" });
    }
    const targetMsg = await Message.findOne({ _id: replyTo, chat: chatId });
    if (targetMsg) {
      validReplyId = targetMsg._id;
    }
  }

  const newMessage = {
    sender: req.user._id,
    content: content.trim(),
    messageType: typeof messageType === "string" && messageType.trim() ? messageType.trim() : "text",
    mediaName: typeof mediaName === "string" && mediaName.trim() ? mediaName.trim() : "none",
    chat: chatId,
    ...(validReplyId ? { replyTo: validReplyId } : {}),
  };

  let message = await Message.create(newMessage);
  message = await message.populate("sender", "name pic email");
  message = await message.populate("chat");
  message = await message.populate({
    path: "replyTo",
    select: "content messageType mediaName sender",
    populate: { path: "sender", select: "name pic" },
  });
  message = await User.populate(message, {
    path: "chat.users",
    select: "name email pic",
  });

  await Chat.findByIdAndUpdate(chatId, {
    latestMessage: message,
  });

  res.status(200).json(message);
});

// FETCH ALL MESSAGES IN A CHAT (MEMBERS ONLY) //
const allMessages = AsyncHandler(async (req, res) => {
  const { chatId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    return res.status(400).send({ message: "Invalid chat ID" });
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).send({ message: "Chat not found" });
  }

  const isMember = chat.users.some(
    (u) => String(u) === String(req.user._id)
  );
  if (!isMember) {
    return res
      .status(403)
      .send({ message: "Not authorized to view messages in this chat" });
  }

  const messages = await Message.find({ chat: chatId })
    .populate("sender", "name pic email")
    .populate("chat")
    .populate({
      path: "replyTo",
      select: "content messageType mediaName sender",
      populate: { path: "sender", select: "name pic" },
    });

  res.status(200).json(messages);
});

// EDIT A TEXT MESSAGE (SENDER ONLY) //
const updateMessage = AsyncHandler(async (req, res) => {
  const { messageId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return res.status(400).json({ message: "Invalid message ID" });
  }

  const { content } = req.body;
  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ message: "Message content cannot be empty" });
  }

  const message = await Message.findById(messageId);
  if (!message) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (String(message.sender) !== String(req.user._id)) {
    return res
      .status(403)
      .json({ message: "You can only edit your own messages" });
  }

  message.content = content.trim();
  message.edited = true;
  await message.save();

  let populated = await message.populate("sender", "name pic email");
  populated = await populated.populate("chat");
  populated = await populated.populate({
    path: "replyTo",
    select: "content messageType mediaName sender",
    populate: { path: "sender", select: "name pic" },
  });
  populated = await User.populate(populated, {
    path: "chat.users",
    select: "name email pic",
  });

  res.status(200).json(populated);
});

// DELETE A MESSAGE (SENDER ONLY) //
const deleteMessage = AsyncHandler(async (req, res) => {
  const { messageId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return res.status(400).json({ message: "Invalid message ID" });
  }

  const message = await Message.findById(messageId).populate("chat");
  if (!message) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (String(message.sender) !== String(req.user._id)) {
    return res
      .status(403)
      .json({ message: "You can only delete your own messages" });
  }

  const chatId = message.chat?._id || message.chat;
  await message.deleteOne();

  const latest = await Message.findOne({ chat: chatId })
    .sort({ createdAt: -1 })
    .populate("sender", "name pic email");
  await Chat.findByIdAndUpdate(chatId, {
    latestMessage: latest ? latest._id : null,
  });

  res.status(200).json({
    _id: messageId,
    chatId,
    latestMessage: latest || null,
  });
});

module.exports = { createMessage, allMessages, updateMessage, deleteMessage };
