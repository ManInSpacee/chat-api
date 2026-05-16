import { prisma } from "../lib/prisma";

export class RoomRepository {
  async create(name: string) {
    const room = await prisma.room.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return room;
  }
}
