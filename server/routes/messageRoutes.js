const express = require("express");
const {
  createMessage,
  allMessages,
  updateMessage,
  deleteMessage,
} = require("../controllers/messageControllers");
const router = express.Router();
const protect = require("../middleware/protectMiddleware");

router.route("/").post(protect, createMessage);
router.route("/:chatId").get(protect, allMessages);
router
  .route("/item/:messageId")
  .put(protect, updateMessage)
  .delete(protect, deleteMessage);

module.exports = router;
