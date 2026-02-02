import { NextRequest } from 'next/server';
import { chatPromptSchema } from '@/lib/validation';
import { ChatService } from '@/lib/services/chat.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validationResult = chatPromptSchema.safeParse(body);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return new Response(
        JSON.stringify({ error: firstError?.message || 'Invalid input' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { prompt, chatId } = validationResult.data;
    if (!chatId) {
      return new Response(
        JSON.stringify({ error: 'chatId is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    const stream = await ChatService.streamChatResponse(prompt, chatId);

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    
    const status = ChatService.getHttpStatus(error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unexpected error occurred' }),
      { status, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
