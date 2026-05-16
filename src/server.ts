import "dotenv/config";
import { createServer } from "http";
import { Server } from "socket.io";
import app from "./app";
import { initChatSockets } from "./sockets/chat.sockets";

const httpServer = createServer(app);
const PORT = 3000;

const io = new Server(httpServer, {
  cors: { origin: "*" },
});
initChatSockets(io);

httpServer.listen(PORT, () => {
  console.log(`Server started at port: http://localhost:${PORT}/`);
});
