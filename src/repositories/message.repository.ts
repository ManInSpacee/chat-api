import { prisma } from "../lib/prisma";

export class MessageRepository {
  async create(userId: string, roomId: string, text: string) {
    const message = await prisma.message.create({
      data: {
        text,
        userId,
        roomId,
      },
    });
    return message;
  }
  async findByRoom(roomId: string) {
    const messages = await prisma.message.findMany({
      where: {
        roomId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
    return messages;
  }
}
