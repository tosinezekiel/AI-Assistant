import { NextRequest, NextResponse } from 'next/server';
import { ChatService } from '@/lib/services/chat.service';

export async function GET() {
  try {
    const chats = await ChatService.getAllChats();
    return NextResponse.json(chats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chats' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const chat = await ChatService.createChat();
    return NextResponse.json(chat);
  } catch (error: any) {
    console.error('Error creating chat:', error);
    const errorMessage = error?.message || 'Failed to create chat';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      await ChatService.deleteChat(id);
      return NextResponse.json({ success: true });
    } else {
      await ChatService.deleteAllChats();
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    console.error('Error deleting chat(s):', error);
    return NextResponse.json(
      { error: 'Failed to delete chat(s)' },
      { status: 500 }
    );
  }
}
