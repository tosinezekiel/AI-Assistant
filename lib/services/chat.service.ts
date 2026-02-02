import OpenAI from 'openai';
import { prisma } from '@/lib/prisma';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const TIMEOUT_MS = 30000;

export class ChatService {
  static async streamChatResponse(prompt: string, chatId: string): Promise<ReadableStream> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const stream = await openai.chat.completions.create(
        {
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          stream: true,
          max_tokens: 1000,
        },
        { signal: controller.signal }
      );

      clearTimeout(timeoutId);

      const encoder = new TextEncoder();
      return new ReadableStream({
        async start(streamController) {
          let fullResponse = '';
          
          try {
            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content || '';
              if (content) {
                fullResponse += content;
                streamController.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                );
              }
            }

            const message = await prisma.message.create({
              data: { prompt, response: fullResponse, chatId },
            });

            streamController.enqueue(
              encoder.encode(`data: ${JSON.stringify({ done: true, id: message.id })}\n\n`)
            );
            streamController.close();
          } catch (error: any) {
            if (error.name !== 'AbortError') {
              streamController.error(error);
            }
          }
        },
      });
    } catch (error: any) {
      clearTimeout(timeoutId);
      throw this.handleOpenAIError(error);
    }
  }

  static async createChat() {
    return await prisma.chat.create({
      data: {},
    });
  }

  static async getAllChats() {
    return await prisma.chat.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' },
          take: 1,
        },
      },
    });
  }

  static async getChatById(id: string) {
    return await prisma.chat.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });
  }

  static async deleteChat(id: string) {
    return await prisma.chat.delete({
      where: { id },
    });
  }

  static async deleteAllChats() {
    return await prisma.chat.deleteMany({});
  }

  private static handleOpenAIError(error: any): Error {
    if (error.name === 'AbortError') {
      return new Error('Request timeout. Please try again.');
    }
    if (error.status === 429) {
      return new Error('Rate limit exceeded. Please try again later.');
    }
    if (error.status === 401) {
      return new Error('Invalid API key. Please check your configuration.');
    }
    return new Error(error.message || 'An unexpected error occurred');
  }

  static getHttpStatus(error: Error): number {
    const message = error.message.toLowerCase();
    if (message.includes('timeout')) {
      return 408;
    }
    if (message.includes('rate limit')) {
      return 429;
    }
    if (message.includes('api key')) {
      return 401;
    }
    return 500;
  }
}
