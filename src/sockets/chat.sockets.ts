import { ChatService } from "./../services/chat.service";
import { Server } from "socket.io";
import { parse } from "cookie";
import { config } from "../config";
import { JwtUser } from "../types/jwt.types";
import jwt from "jsonwebtoken";

export function initChatSockets(io: Server) {
  io.use((socket, next) => {
    const cookie = parse(socket.handshake.headers.cookie || "");
    const token = cookie.accessToken;
    if (!token) return next(new Error("No token"));
    try {
      const payload = jwt.verify(token, config.jwtAccessSecret) as JwtUser;
      socket.data.user = payload;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  const chatService = new ChatService();
  io.on("connection", (socket) => {
    socket.on("join-room", async (roomName: string) => {
      const { room, messages } = await chatService.joinRoom(roomName);
      socket.join(room.id);
      socket.data.roomId = room.id;
      socket.emit("history", messages);
    });
    socket.on("send-message", async (text: string) => {
      const userId = socket.data.user.userId;
      const roomId = socket.data.roomId;
      if (!roomId) {
        socket.emit("error", "Join a room first");
        return;
      }
      const message = await chatService.sendMessage(userId, roomId, text);
      io.to(roomId).emit("message", message);
    });
  });
}
