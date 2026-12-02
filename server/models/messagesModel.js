const mongoose = require("mongoose");

// SCHEMA AND MODEL FOR MESSAGES
const messageModel = mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    content: { type: String, trim: true },
    messageType: { type: String, trim: true },
    mediaName: { type: String, trim: true },
    chat: { type: mongoose.Schema.Types.ObjectId, ref: "Chat" },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    edited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageModel.index({ chat: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageModel);
module.exports = Message;
