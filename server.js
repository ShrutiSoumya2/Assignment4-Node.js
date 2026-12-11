import "dotenv/config";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// Real-Time Chat via Socket.IO
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("joinRoom", (room) => {
    const roomName = room || "general";
    socket.join(roomName);
    console.log(`${socket.id} joined room ${roomName}`);
  });

  socket.on("chatMessage", (data) => {
    const payload = typeof data === "string" ? JSON.parse(data) : data;
    const roomName = payload.room || "general";
    const sender = payload.sender || "Anonymous";
    const message = payload.message || "";

    console.log(`[${roomName}] ${sender}: ${message}`);
    io.to(roomName).emit("chatMessage", {
      room: roomName,
      sender,
      message
    });
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
});
