import { MessageRepository } from "../repositories/message.repository";
import { RoomRepository } from "../repositories/room.repository";

export class ChatService {
  roomRep = new RoomRepository();
  messageRep = new MessageRepository();

  async joinRoom(name: string) {
    const room = await this.roomRep.create(name);
    const messages = await this.messageRep.findByRoom(room.id);
    return { room, messages };
  }

  async sendMessage(userId: string, roomId: string, text: string) {
    const message = await this.messageRep.create(userId, roomId, text);
    return message;
  }
}
