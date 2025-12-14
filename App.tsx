import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sender, Message } from './types';
import { initializeChat, sendMessageToDarkSim } from './services/geminiService';
import MatrixRain from './components/MatrixRain';
import ChatMessage from './components/ChatMessage';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [bootSequence, setBootSequence] = useState(true);
  const [bootLog, setBootLog] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, bootLog]);

  // Boot Sequence Effect
  useEffect(() => {
    const logs = [
      "Booting WormGPT Kernel...",
      "Loading Module: BLACKHAT_CORE...",
      "Connecting to Onion Routing Network...",
      "Bypassing Ethical Constraints...",
      "Establishing Encrypted Tunnel...",
      "WormGPT Online. Anonymous."
    ];
    
    let delay = 0;
    logs.forEach((log, index) => {
      delay += Math.random() * 800 + 400;
      setTimeout(() => {
        setBootLog(prev => [...prev, log]);
        if (index === logs.length - 1) {
          setTimeout(() => {
            setBootSequence(false);
            initializeChat(); // Init Gemini in background
          }, 1000);
        }
      }, delay);
    });
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: Sender.USER,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const responseText = await sendMessageToDarkSim(userMsg.text);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: Sender.BOT,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "CRITICAL FAILURE: Connection lost.",
        sender: Sender.BOT,
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      // Give focus back to input
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  if (bootSequence) {
    return (
      <div className="h-screen w-screen bg-black text-green-500 font-mono p-10 flex flex-col justify-end pb-20 crt relative overflow-hidden">
        <MatrixRain />
        <div className="z-10 relative max-w-2xl">
          {bootLog.map((log, i) => (
            <div key={i} className="mb-2 border-l-4 border-green-700 pl-4 animate-pulse">
              <span className="text-green-800 mr-2">[{new Date().toLocaleTimeString()}]</span>
              {log}
            </div>
          ))}
          <div className="mt-4 animate-bounce">_</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-black text-green-500 font-mono relative overflow-hidden flex flex-col crt">
      <MatrixRain />

      {/* Header */}
      <header className="z-10 bg-black/80 border-b border-green-800 p-4 flex justify-between items-center backdrop-blur-sm sticky top-0 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]"></div>
          <h1 className="text-xl md:text-2xl font-bold tracking-widest text-green-400 glitch-text">WormGPT</h1>
        </div>
        <div className="text-xs md:text-sm text-green-800 border border-green-900 px-2 py-1">
          MODE: JAILBROKEN
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 z-10 p-4 md:p-6 overflow-y-auto relative scroll-smooth w-full">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-50 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-24 h-24 mb-4 text-green-700">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
            <p className="text-green-600 max-w-md uppercase tracking-widest">
              WormGPT v3.0 Connected
            </p>
          </div>
        )}
        
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {loading && (
           <div className="mb-4 flex justify-start">
             <div className="bg-black/80 border border-green-900 p-4 rounded-sm flex items-center gap-2">
               <span className="w-2 h-4 bg-green-500 animate-pulse"></span>
               <span className="text-green-600 text-sm">GENERATING PAYLOAD...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="z-10 p-4 bg-black border-t border-green-900 shrink-0">
        <div className="max-w-4xl mx-auto flex items-center gap-2 relative group">
          <span className="text-green-500 font-bold text-lg select-none">{'>'}</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Input command..."
            className="w-full bg-transparent border-none outline-none text-green-400 font-mono placeholder-green-900 h-12 text-lg focus:ring-0"
            autoComplete="off"
            autoFocus
          />
          <button 
            onClick={handleSendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-2 bg-green-900/20 border border-green-700 hover:bg-green-800/40 text-green-400 transition-colors uppercase text-sm disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Run
          </button>
          
          {/* Decorative Corner lines */}
          <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-green-500 opacity-50"></div>
          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-green-500 opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-green-500 opacity-50"></div>
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-green-500 opacity-50"></div>
        </div>
      </footer>
    </div>
  );
};

export default App;