import React from 'react';
import { Role, ChatMessage } from '../types';
import { CodeBlock } from './CodeBlock';
import { Bot, User, Sparkles } from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Simple regex to split code blocks from text
  // Matches ```lang ... ```
  const parts = message.content.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`flex w-full mb-4 md:mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] lg:max-w-[75%] gap-3 md:gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar - Slightly smaller on mobile if needed, but 8 is fine */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
            isUser ? 'bg-neon-blue/20 text-neon-blue' : 'bg-neon-cyan/20 text-neon-cyan'
        }`}>
            {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
            <div className={`px-4 py-3 md:px-5 md:py-4 rounded-xl md:rounded-2xl ${
                isUser 
                ? 'bg-gradient-to-br from-indigo-600/30 to-blue-600/30 border border-indigo-500/30 text-gray-100 rounded-tr-sm' 
                : 'glass-panel text-gray-200 rounded-tl-sm'
            }`}>
                {message.isThinking && (
                    <div className="flex items-center gap-2 mb-2 md:mb-3 text-[10px] md:text-xs text-neon-pink font-mono uppercase tracking-widest opacity-80">
                        <Sparkles size={12} className="animate-pulse" />
                        Analyzing Architecture...
                    </div>
                )}
                
                <div className="prose prose-invert max-w-none text-sm md:text-base leading-6 md:leading-7 break-words">
                    {parts.map((part, index) => {
                        if (part.startsWith('```')) {
                            const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
                            if (match) {
                                return <CodeBlock key={index} language={match[1] || ''} code={match[2]} />;
                            }
                        }
                        // Render regular text (preserving newlines significantly improves readability)
                        return (
                            <span key={index} className="whitespace-pre-wrap">
                                {part}
                            </span>
                        );
                    })}
                </div>
            </div>
            <span className="text-[10px] text-gray-500 mt-1 md:mt-2 px-1">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
        </div>
      </div>
    </div>
  );
};