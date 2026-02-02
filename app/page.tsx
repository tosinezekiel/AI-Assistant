"use client";

import { useState, useEffect } from "react";
import ChatHistory from "@/components/ChatHistory";
import ChatConversation from "@/components/ChatConversation";
import PromptInput from "@/components/PromptInput";
import ErrorState from "@/components/ErrorState";
import ConfirmModal from "@/components/ConfirmModal";

export interface ChatMessage {
  id: string;
  prompt: string;
  response: string;
  timestamp: Date;
}

interface Chat {
  id: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export default function Home() {
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null }>({
    isOpen: false,
    id: null,
  });
  const [clearModal, setClearModal] = useState(false);

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chats`);
      if (response.ok) {
        const data = await response.json();
        const formattedChats = data.map((chat: any) => ({
          ...chat,
          messages: chat.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        }));
        setChats(formattedChats);
      }
    } catch (error) {
      console.error('Failed to fetch chats:', error);
    }
  };

  const createNewChat = async () => {
    if (currentChatId && messages.length > 0) {
      await fetchChats();
    }
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chats`, {
        method: 'POST',
      });
      
      if (response.ok) {
        const newChat = await response.json();
        setCurrentChatId(newChat.id);
        setMessages([]);
        setError(null);
        await fetchChats();
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create chat' }));
        setError(errorData.error || 'Failed to create chat. Please try again.');
      }
    } catch (error) {
      console.error('Failed to create new chat:', error);
      setError('Failed to create chat. Please try again.');
    }
  };

  const loadChat = async (chatId: string) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chats/${chatId}`);
      
      if (response.ok) {
        const chat = await response.json();
        setCurrentChatId(chat.id);
        setMessages(
          chat.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }))
        );
        setError(null);
      }
    } catch (error) {
      console.error('Failed to load chat:', error);
    }
  };

  const handleSubmit = async (prompt: string) => {
    if (!prompt.trim()) return;

    let chatId = currentChatId;
    if (!chatId) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const createResponse = await fetch(`${baseUrl}/api/chats`, {
          method: 'POST',
        });
        if (createResponse.ok) {
          const newChat = await createResponse.json();
          chatId = newChat.id;
          setCurrentChatId(chatId);
          await fetchChats();
        } else {
          throw new Error('Failed to create chat');
        }
      } catch (error) {
        setError('Failed to create chat. Please try again.');
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    const tempId = `temp-${Date.now()}`;
    const tempMessage: ChatMessage = {
      id: tempId,
      prompt,
      response: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, chatId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullResponse += data.content;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempId
                        ? { ...msg, response: fullResponse }
                        : msg
                    )
                  );
                }
                if (data.done && data.id) {
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempId
                        ? { ...msg, id: data.id }
                        : msg
                    )
                  );
                  await fetchChats();
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e);
              }
            }
          }
        }
      }
    } catch (error) {
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearRequest = () => {
    setClearModal(true);
  };

  const handleClear = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chats`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setChats([]);
        setMessages([]);
        setCurrentChatId(null);
        setError(null);
      }
    } catch (error) {
      console.error('Failed to clear chats:', error);
    }
  };

  const handleDeleteRequest = (id: string) => {
    setDeleteModal({ isOpen: true, id });
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/chats?id=${deleteModal.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setChats((prev) => prev.filter((chat) => chat.id !== deleteModal.id));
        if (currentChatId === deleteModal.id) {
          setCurrentChatId(null);
          setMessages([]);
        }
      }
    } catch (error) {
      console.error('Failed to delete chat:', error);
    }
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="h-screen flex flex-col">
        <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                AI Chat Assistant
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                powered by OpenAI
              </p>
            </div>
            {chats.length > 0 && (
              <button
                onClick={handleClearRequest}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200 font-medium text-sm"
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden relative">
          <div className="w-2/3 flex flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 relative">
            <div className="flex-1 overflow-hidden pb-24">
              <ChatConversation messages={messages} isLoading={isLoading} />
            </div>

            <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-800 shadow-lg">
              {error && (
                <div className="mb-3">
                  <ErrorState message={error} />
                </div>
              )}
              <PromptInput onSubmit={handleSubmit} onError={handleError} />
            </div>
          </div>

          <div className="w-1/3 bg-slate-50 dark:bg-slate-900 overflow-y-auto">
            <div className="p-4">
              <ChatHistory
                chats={chats}
                currentChatId={currentChatId}
                onSelectChat={loadChat}
                onNewChat={createNewChat}
                onDeleteRequest={handleDeleteRequest}
              />
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title="Delete Chat"
        message="Are you sure you want to delete this chat? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      <ConfirmModal
        isOpen={clearModal}
        onClose={() => setClearModal(false)}
        onConfirm={handleClear}
        title="Clear All History"
        message="Are you sure you want to delete all chat history? This action cannot be undone."
        confirmText="Clear All"
        cancelText="Cancel"
        variant="danger"
      />
    </main>
  );
}
