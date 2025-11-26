import React, { useState, useRef, useEffect } from 'react';
import { Menu, Send, StopCircle, Paperclip, Mic } from 'lucide-react';
import { MessageBubble } from './components/MessageBubble';
import { Sidebar } from './components/Sidebar';
import { streamCompletion } from './services/geminiService';
import { ChatMessage, Role, ModelTier } from './types';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: Role.MODEL,
      content: "System Online. NeuroCode Architect v2 initialized.\n\nI am ready to assist with complex system design, code refactoring, or algorithmic challenges. Select **Neuro Architect** for deep reasoning tasks.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modelTier, setModelTier] = useState<ModelTier>(ModelTier.SPEED);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle textarea auto-resize
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = inputRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Placeholder for AI response
    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      role: Role.MODEL,
      content: '', // Start empty
      timestamp: Date.now(),
      isThinking: modelTier === ModelTier.ARCHITECT // Show thinking indicator if Pro model
    };

    setMessages(prev => [...prev, initialAiMsg]);

    try {
      // Mock context (in a real app, this would come from selected files)
      const context = [
        `// Current File: App.tsx\n// User is working on a React + Tailwind + Gemini app.`
      ];

      const streamResult = await streamCompletion(
        [...messages, userMsg], 
        modelTier,
        context
      );

      let fullText = '';

      for await (const chunk of streamResult) {
        const text = chunk.text;
        if (text) {
          fullText += text;
          
          setMessages(prev => prev.map(msg => 
            msg.id === aiMsgId 
              ? { ...msg, content: fullText, isThinking: false } // Turn off thinking once token arrives
              : msg
          ));
        }
      }

    } catch (error) {
      console.error("Error generating response:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, content: "**Error:** System connection interrupted. Please check API configuration.", isThinking: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-obsidian text-gray-200 font-sans selection:bg-neon-cyan selection:text-black">
      
      <Sidebar 
        currentModel={modelTier} 
        setModel={setModelTier} 
        isOpen={isSidebarOpen} 
      />

      {/* Main Content Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full relative">
        
        {/* Header */}
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-[#0B0C10]/95 backdrop-blur z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden text-gray-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${modelTier === ModelTier.ARCHITECT ? 'bg-neon-pink shadow-[0_0_8px_#F05D5E]' : 'bg-neon-cyan shadow-[0_0_8px_#66FCF1]'}`}></div>
                <span className="font-mono text-sm tracking-wide text-gray-300">
                    {modelTier === ModelTier.ARCHITECT ? 'ARCHITECT_MODE' : 'SPEED_MODE'}
                </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-xs text-gray-500 font-mono hidden sm:block">
                LATENCY: 42ms
             </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10] to-transparent z-20">
          <div className="max-w-4xl mx-auto relative group">
            
            {/* Input Container */}
            <div className={`
                relative bg-[#1F2833] rounded-xl border border-gray-700 shadow-2xl transition-all duration-300
                ${isLoading ? 'opacity-90' : 'group-hover:border-gray-500 group-focus-within:border-neon-cyan/50 group-focus-within:shadow-[0_0_20px_rgba(102,252,241,0.05)]'}
            `}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Architect to refactor code, design systems, or debug..."
                className="w-full bg-transparent text-gray-100 p-4 pr-32 max-h-60 min-h-[60px] resize-none outline-none font-sans placeholder:text-gray-600"
                rows={1}
                disabled={isLoading}
              />

              {/* Toolbar */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                 <button className="p-2 text-gray-500 hover:text-neon-cyan transition-colors rounded-lg hover:bg-gray-800" title="Attach Context">
                    <Paperclip size={18} />
                 </button>
                 <button className="p-2 text-gray-500 hover:text-neon-cyan transition-colors rounded-lg hover:bg-gray-800" title="Voice Input">
                    <Mic size={18} />
                 </button>
                 
                 <div className="h-6 w-px bg-gray-700 mx-1"></div>

                <button
                  onClick={handleSubmit}
                  disabled={!input.trim() || isLoading}
                  className={`
                    p-2 rounded-lg flex items-center justify-center transition-all duration-200
                    ${input.trim() && !isLoading 
                        ? 'bg-neon-blue text-white shadow-lg hover:bg-neon-cyan hover:text-black' 
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'}
                  `}
                >
                  {isLoading ? <StopCircle size={18} className="animate-pulse" /> : <Send size={18} />}
                </button>
              </div>
            </div>
            
            {/* Footer Tip */}
            <div className="text-center mt-3 text-[10px] text-gray-600 font-mono">
                Press <span className="text-gray-400">Enter</span> to send, <span className="text-gray-400">Shift + Enter</span> for new line.
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}

export default App;