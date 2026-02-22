import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface TypingAreaProps {
  text: string;
  userInput: string;
  className?: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  status: 'idle' | 'running' | 'finished';
}

export function TypingArea({ text, userInput, className, onInputChange, status }: TypingAreaProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Auto-focus on mount or reset
    if (status !== 'finished') {
      inputRef.current?.focus();
    }
  }, [status]);

  const handleAreaClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      className={cn("relative font-mono text-2xl leading-relaxed outline-none cursor-text min-h-[150px]", className)}
      onClick={handleAreaClick}
    >
      <textarea
        ref={inputRef}
        value={userInput}
        onChange={onInputChange}
        className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-default resize-none overflow-hidden"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck="false"
        disabled={status === 'finished'}
      />

      <div className="pointer-events-none break-all whitespace-pre-wrap select-none">
        {text.split('').map((char, index) => {
          let colorClass = "text-slate-400"; // default: not reached
          let bgClass = "";
          let decorationClass = "";

          const isCurrent = index === userInput.length;
          const isTyped = index < userInput.length;

          if (isTyped) {
            const userChar = userInput[index];
            if (userChar === char) {
              colorClass = "text-slate-900"; // correct
            } else {
              colorClass = "text-red-500"; // incorrect
              bgClass = "bg-red-100";
              decorationClass = "underline decoration-red-500";
            }
          } else if (isCurrent) {
            // Current cursor position
            bgClass = "bg-blue-200 border-b-2 border-blue-500 animate-pulse";
            colorClass = "text-slate-900";
          }

          return (
            <span key={index} className={cn(colorClass, bgClass, decorationClass, "transition-colors duration-75 px-[1px]")}>
              {char}
            </span>
          );
        })}
      </div>

      {status === 'idle' && userInput.length === 0 && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-400 opacity-50 pointer-events-none animate-pulse">
          Type to start...
        </div>
      )}
    </div>
  );
}
