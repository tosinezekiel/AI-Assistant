"use client";

import { useState, useMemo } from "react";
import { MagnifyingGlassIcon, TrashIcon, PlusIcon } from "@heroicons/react/24/outline";
import { ChatMessage } from "@/app/page";
import EmptyState from "./EmptyState";

interface Chat {
  id: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface ChatHistoryProps {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteRequest?: (id: string) => void;
}

export default function ChatHistory({ 
  chats, 
  currentChatId, 
  onSelectChat, 
  onNewChat,
  onDeleteRequest 
}: ChatHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = useMemo(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return chats.filter((chat) =>
        chat.messages.some(
          (message) =>
            message.prompt.toLowerCase().includes(query) ||
            message.response.toLowerCase().includes(query)
        )
      );
    }
    return chats;
  }, [chats, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          History
        </h2>
        <button
          onClick={onNewChat}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          <span>New Chat</span>
        </button>
      </div>

      {chats.length === 0 ? (
        <EmptyState
          title="No chat history"
          description="Your conversation history will appear here"
        />
      ) : (
        <>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent dark:bg-slate-700 dark:text-slate-100 placeholder-slate-400 text-sm"
            />
          </div>

          {filteredChats.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
              No results found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredChats.map((chat) => {
                const firstMessage = chat.messages[0];
                const isActive = currentChatId === chat.id;
                
                return (
                  <div
                    key={chat.id}
                    onClick={() => onSelectChat(chat.id)}
                    className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 group ${
                      isActive
                        ? 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-300 dark:border-cyan-600'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-cyan-300 dark:hover:border-cyan-600'
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        isActive ? 'bg-cyan-500' : 'bg-cyan-500'
                      }`}></div>
                      <div className="flex-1 min-w-0">
                        {firstMessage ? (
                          <>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {firstMessage.prompt}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {firstMessage.response}
                            </p>
                          </>
                        ) : (
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Empty chat
                          </p>
                        )}
                      </div>
                      {onDeleteRequest && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRequest(chat.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                          title="Delete chat"
                        >
                          <TrashIcon className="h-4 w-4 text-red-500" />
                        </button>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500" suppressHydrationWarning>
                      {new Date(chat.createdAt).toLocaleDateString()} {new Date(chat.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
