import { prisma } from '@/lib/prisma';

export class MessageService {
  static async getMessagesByChatId(chatId: string) {
    return await prisma.message.findMany({
      where: { chatId },
      orderBy: { timestamp: 'asc' },
    });
  }

  static async getMessageById(id: string) {
    return await prisma.message.findUnique({
      where: { id },
    });
  }

  static async deleteMessage(id: string) {
    return await prisma.message.delete({
      where: { id },
    });
  }

  static async createMessage(prompt: string, response: string, chatId: string) {
    return await prisma.message.create({
      data: { prompt, response, chatId },
    });
  }
}
