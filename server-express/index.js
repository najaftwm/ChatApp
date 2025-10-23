// server-express/index.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
  },
});

const users = {}; // { socketId: username }
const messages = {}; // { username: [{ sender, text }] }

io.on("connection", (socket) => {
  console.log("🟢 New connection:", socket.id);

  // user joins
  socket.on("join", (username) => {
    if (!username) return;
    users[socket.id] = username;
    messages[username] = messages[username] || [];
    console.log(`👤 ${username} joined`);
    io.emit("userList", Object.values(users));
  });

  // user sends message
  socket.on("message", ({ user, text }) => {
    if (!user || !text) return;
    messages[user] = messages[user] || [];
    messages[user].push({ sender: user, text });
    io.emit("message", { user, text });
  });

  // company replies to a user
  socket.on("reply", ({ username, text }) => {
    if (!username || !text) return;
    messages[username] = messages[username] || [];
    messages[username].push({ sender: "Company", text });
    io.emit("message", { user: username, sender: "Company", text });
  });

  // disconnect
  socket.on("disconnect", () => {
    const username = users[socket.id];
    if (username) {
      delete users[socket.id];
      console.log(`❌ ${username} disconnected`);
      io.emit("userList", Object.values(users));
    }
  });
});

server.listen(5000, () => console.log("🚀 Server running on port 5000"));
