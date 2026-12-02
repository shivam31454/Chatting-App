const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const Chat = require("./models/chatsModel");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

require("dotenv").config();
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

const app = express();

// TRUST REVERSE PROXY (Render/Railway/Vercel/Nginx) FOR RATE LIMITING & IP HEADERS
app.set("trust proxy", 1);

// SECURITY HEADERS
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : "*";

const corsOptions = {
  origin: allowedOrigins,
  credentials: allowedOrigins !== "*",
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// RATE LIMITING
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts, please try again later." },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please slow down." },
});

app.use("/api/users/login", authLimiter);
app.use("/api/users/signUp", authLimiter);
app.use("/api/users/signup", authLimiter);
app.use("/api", apiLimiter);

// ACCEPT JSON DATA WITH EXPLICIT PAYLOAD CAP
app.use(express.json({ limit: "1mb" }));

// CONNECT TO MONGO-DB ATLAS
const connectDb = require("./configs/db");
connectDb();

// HEALTH CHECK ROUTE
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// API ROUTES
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);

// SERVE FRONTEND IN PRODUCTION IF BUILD EXISTS
const clientBuildPath = path.resolve(__dirname, "../client/build");
const clientIndexPath = path.join(clientBuildPath, "index.html");
if (process.env.NODE_ENV === "production" && fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientBuildPath));
  app.get("*", (req, res) => {
    res.sendFile(clientIndexPath);
  });
} else {
  app.get("/", (req, res) => {
    res.send("BackEnd connected");
  });
}

// ERROR HANDLING (notFound MUST come before errorHandler)
app.all("*", notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () =>
  console.log(`Server started on port ${PORT}`)
);

// SOCKET.IO WITH JWT HANDSHAKE AUTHENTICATION
const io = require("socket.io")(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
  path: "/socket.io",
});

// Map<userId, Set<socketId>> to support multiple tabs per user accurately
const onlineUsers = new Map();

io.use((socket, next) => {
  try {
    const authToken =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization || "").replace(/^Bearer\s+/i, "");

    if (!authToken) {
      return next(new Error("Authentication error: missing token"));
    }

    const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
    if (!decoded?.id) {
      return next(new Error("Authentication error: invalid token"));
    }

    socket.userId = String(decoded.id);
    next();
  } catch (err) {
    next(new Error("Authentication error: invalid or expired token"));
  }
});

io.engine.on("connection_error", (err) => {
  console.log("connection_error", err.code, err.message);
});

io.on("connection", (socket) => {
  const authenticatedUserId = socket.userId;

  // Automatically join authenticated user's private room
  socket.join(authenticatedUserId);
  if (!onlineUsers.has(authenticatedUserId)) {
    onlineUsers.set(authenticatedUserId, new Set());
  }
  onlineUsers.get(authenticatedUserId).add(socket.id);
  io.emit("onlineusers", Array.from(onlineUsers.keys()));

  socket.on("setup", () => {
    socket.join(authenticatedUserId);
    socket.emit("connected");
    io.emit("onlineusers", Array.from(onlineUsers.keys()));
  });

  socket.on("disconnect", () => {
    const sockets = onlineUsers.get(authenticatedUserId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        onlineUsers.delete(authenticatedUserId);
      }
    }
    io.emit("onlineusers", Array.from(onlineUsers.keys()));
  });

  socket.on("typing", (targetUserId) => {
    if (!targetUserId || typeof targetUserId !== "string") return;
    socket.to(targetUserId).emit("typing", authenticatedUserId);
  });

  socket.on("new message", async (newMessageReceived) => {
    try {
      const chatId = newMessageReceived?.chat?._id || newMessageReceived?.chat;
      if (!chatId || String(newMessageReceived?.sender?._id) !== authenticatedUserId) {
        return;
      }

      const chat = await Chat.findById(chatId).select("users");
      if (!chat || !Array.isArray(chat.users)) return;
      if (!chat.users.some((u) => String(u) === authenticatedUserId)) return;

      chat.users.forEach((uid) => {
        socket.to(String(uid)).emit("message received", newMessageReceived);
      });
    } catch {
      // ignore malformed socket event
    }
  });

  socket.on("message updated", async (updatedMessage) => {
    try {
      const chatId = updatedMessage?.chat?._id || updatedMessage?.chat;
      if (!chatId || String(updatedMessage?.sender?._id) !== authenticatedUserId) {
        return;
      }

      const chat = await Chat.findById(chatId).select("users");
      if (!chat || !Array.isArray(chat.users)) return;
      if (!chat.users.some((u) => String(u) === authenticatedUserId)) return;

      chat.users.forEach((uid) => {
        socket.to(String(uid)).emit("message updated", updatedMessage);
      });
    } catch {
      // ignore malformed socket event
    }
  });

  socket.on("message deleted", async (payload) => {
    try {
      const chatId = payload?.chatId;
      if (!chatId || String(payload?.senderId) !== authenticatedUserId) {
        return;
      }

      const chat = await Chat.findById(chatId).select("users");
      if (!chat || !Array.isArray(chat.users)) return;
      if (!chat.users.some((u) => String(u) === authenticatedUserId)) return;

      chat.users.forEach((uid) => {
        socket.to(String(uid)).emit("message deleted", payload);
      });
    } catch {
      // ignore malformed socket event
    }
  });
});
