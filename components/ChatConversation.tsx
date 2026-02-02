"use client";

import { ChatMessage } from "@/app/page";
import { useEffect, useRef } from "react";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import EmptyState from "./EmptyState";

interface ChatConversationProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export default function ChatConversation({ messages, isLoading }: ChatConversationProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
        {messages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-full">
            <EmptyState
              title="Start a conversation"
              description=""
              className="py-0"
              icon={
                <ChatBubbleLeftRightIcon className="mx-auto h-16 w-16 text-slate-400" />
              }
            />
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className="space-y-4">
            <div className="flex justify-end">
              <div className="max-w-[70%]">
                <div className="bg-cyan-500 text-white rounded-2xl rounded-tr-none px-4 py-3 shadow-md">
                  <p className="text-sm whitespace-pre-wrap">{message.prompt}</p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block text-right" suppressHydrationWarning>
                  {message.timestamp.toLocaleTimeString()}
                </span>
              </div>
            </div>

            <div className="flex justify-start">
              <div className="max-w-[70%]">
                <div className="bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-md">
                  <p className="text-sm whitespace-pre-wrap">
                    {message.response || (
                      <span className="text-slate-400">Thinking...</span>
                    )}
                  </p>
                </div>
                {message.response && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block text-left" suppressHydrationWarning>
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && messages.length > 0 && messages[messages.length - 1]?.response === '' && (
          <div className="flex justify-start">
            <div className="max-w-[70%]">
              <div className="bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-md">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm text-slate-600 dark:text-slate-400">AI is thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
