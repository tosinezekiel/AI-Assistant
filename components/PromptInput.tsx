"use client";

import { useState, FormEvent, useRef, useEffect } from "react";
import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import AutoGrowingTextarea, { AutoGrowingTextareaRef } from "./AutoGrowingTextarea";

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  onError: (error: string) => void;
}

export default function PromptInput({ onSubmit, onError }: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [borderRadius, setBorderRadius] = useState<'full' | 'lg' | 'md'>('full');
  const textareaRef = useRef<AutoGrowingTextareaRef>(null);

  const handleSubmit = (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    
    if (!prompt.trim()) {
      onError("Please enter a prompt");
      return;
    }

    onSubmit(prompt);
    setPrompt("");
  };

  useEffect(() => {
    if (!prompt || prompt.trim() === '') {
      const timer = setTimeout(() => {
        textareaRef.current?.reset();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [prompt]);

  return (
    <form onSubmit={handleSubmit}>
      <div className="relative">
        <AutoGrowingTextarea
          ref={textareaRef}
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask me anything..."
          minRows={1}
          maxRows={6}
          maxHeight="200px"
          onBorderRadiusChange={setBorderRadius}
          className="w-full px-4 py-3 pr-12 border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 focus:border-transparent dark:bg-slate-700 dark:text-slate-100 placeholder-slate-400"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <button
          type="submit"
          className={`absolute right-2 bottom-3 p-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full transition-colors duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            borderRadius === 'full' ? 'bottom-2' : borderRadius === 'lg' ? 'bottom-2.5' : 'bottom-2.5'
          }`}
          disabled={!prompt.trim()}
        >
          <PaperAirplaneIcon className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
}
