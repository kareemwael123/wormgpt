import React, { useState, useEffect } from 'react';
import { Message, Sender } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  // Simple markdown-like parser for code blocks would be complex, 
  // so we will just split by ``` to style code differently.
  
  const renderContent = (text: string) => {
    const parts = text.split(/```/);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        // Code block
        // Remove generic language name if present (e.g. "python")
        const cleanPart = part.replace(/^[a-z]+\n/, '');
        return (
          <div key={index} className="my-2 p-3 bg-gray-900 border border-green-800 text-green-300 font-code text-xs md:text-sm overflow-x-auto rounded shadow-lg">
            <pre>{cleanPart}</pre>
          </div>
        );
      } else {
        // Normal text
        return <span key={index} className="whitespace-pre-wrap">{part}</span>;
      }
    });
  };

  return (
    <div className={`mb-4 flex ${message.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`
          max-w-[90%] md:max-w-[80%] p-2 md:p-4 rounded-sm border-l-2
          ${message.sender === Sender.USER 
            ? 'bg-green-900/20 border-green-500 text-green-100' 
            : message.isError 
              ? 'bg-red-900/20 border-red-500 text-red-500' 
              : 'bg-black/80 border-green-700 text-green-500 shadow-[0_0_10px_rgba(0,255,0,0.2)]'
          }
        `}
      >
        <div className="text-[10px] uppercase opacity-50 mb-1 flex items-center gap-2">
          {message.sender === Sender.BOT && <span className="animate-pulse">●</span>}
          {message.sender === Sender.USER ? '> USER_ID: ANONYMOUS' : '> SYSTEM: DARK_SIM'}
          <span className="ml-auto">{new Date(message.timestamp).toLocaleTimeString()}</span>
        </div>
        <div className="font-mono text-sm md:text-base leading-relaxed">
          {renderContent(message.text)}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;