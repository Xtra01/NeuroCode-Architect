import React, { useState, useRef, useEffect } from 'react';
import { Menu, Send, StopCircle, Paperclip, Mic, Loader2, ShieldCheck, BrainCircuit, ScanSearch, Scale, Eye, Users, FileCode, CheckCircle2, LayoutTemplate } from 'lucide-react';
import { MessageBubble } from './components/MessageBubble';
import { Sidebar } from './components/Sidebar';
import { streamCompletion } from './services/geminiService';
import { ChatMessage, Role, ModelTier } from './types';

// Thinking phases - Updated for v8.0
const THINKING_PHASES = [
  { text: "Initializing Holographic Workbench...", icon: Loader2 },
  { text: "Simulating User Experience (Mobile/Desktop)...", icon: LayoutTemplate },
  { text: "Designing Diagnostic HUD Layers...", icon: ScanSearch },
  { text: "Running Virtual Peer Review & Linter...", icon: CheckCircle2 },
  { text: "Compiling Standalone Artifacts...", icon: FileCode },
  { text: "Finalizing Production-Grade Architecture...", icon: ShieldCheck },
];

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: Role.MODEL,
      content: "## System Online: NeuroCode Architect v8.0\n\nWelcome to the **Holographic Workbench**. I am your Lead Engineer.\n\n### 🚀 v8.0 Features:\n> **System Audit:**\n> *   [x] **Device Simulation**: Test UI on Mobile/Tablet/Desktop in real-time.\n> *   [x] **Diagnostic HUD**: Automated architecture reviews.\n> *   [x] **Artifact Engine**: Single-file, copy-paste ready HTML/React output.\n\nType 'Build a crypto landing page' to see the workbench in action.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingPhase, setThinkingPhase] = useState(0);
  const [modelTier, setModelTier] = useState<ModelTier>(ModelTier.SPEED);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const thinkingIntervalRef = useRef<number | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, thinkingPhase]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = inputRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const startThinkingSimulation = () => {
    setThinkingPhase(0);
    thinkingIntervalRef.current = window.setInterval(() => {
      setThinkingPhase(prev => (prev + 1) % THINKING_PHASES.length);
    }, 1200);
  };

  const stopThinkingSimulation = () => {
    if (thinkingIntervalRef.current) {
      clearInterval(thinkingIntervalRef.current);
      thinkingIntervalRef.current = null;
    }
    setThinkingPhase(0);
  };

  const clearHistory = () => {
    setMessages([
        {
          id: Date.now().toString(),
          role: Role.MODEL,
          content: "## Memory Cleared\n\nContext has been reset to optimize token usage. Ready for new tasks.",
          timestamp: Date.now()
        }
    ]);
    setIsSidebarOpen(false);
  };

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
    startThinkingSimulation();

    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      role: Role.MODEL,
      content: '', 
      timestamp: Date.now(),
      isThinking: true 
    };

    setMessages(prev => [...prev, initialAiMsg]);

    try {
      const context = [
        `// Stack: React 18, Tailwind`,
        `// Requirement: Generate Standalone HTML with CDN`,
        `// Compliance: Strict Type Safety`
      ];

      const streamResult = await streamCompletion(
        [...messages, userMsg], 
        modelTier,
        context
      );

      let fullText = '';
      let hasStartedStreaming = false;

      for await (const chunk of streamResult) {
        const text = chunk.text;
        if (text) {
          if (!hasStartedStreaming) {
            hasStartedStreaming = true;
            stopThinkingSimulation(); 
          }
          fullText += text;
          
          setMessages(prev => prev.map(msg => 
            msg.id === aiMsgId 
              ? { ...msg, content: fullText, isThinking: false } 
              : msg
          ));
        }
      }

    } catch (error: any) {
      console.error("Error generating response:", error);
      stopThinkingSimulation();
      
      let errorTitle = "⚠️ System Alert";
      let errorBody = "Connection instability detected in the neural link. My internal circuit breakers have prevented a complete crash, but the request could not be fulfilled.\n\n*Action*: Please retry the request.";

      if (error.isQuotaExceeded || error.message?.includes('429') || error.message?.includes('quota')) {
        errorTitle = "🛑 Quota Limit Reached";
        errorBody = "You have exceeded the Google Gemini API rate limits (HTTP 429).\n\n*   **Status**: RESOURCE_EXHAUSTED\n*   **Action**: Please wait a moment before sending a new message to allow the quota to reset.\n*   **Tip**: Use the 'Clear Memory' button in the sidebar to reduce token usage.";
      }

      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, content: `## ${errorTitle}\n\n${errorBody}`, isThinking: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
      stopThinkingSimulation();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const CurrentPhaseIcon = THINKING_PHASES[thinkingPhase].icon;

  return (
    <div className="flex h-screen overflow-hidden bg-obsidian text-gray-200 font-sans selection:bg-neon-cyan selection:text-black">
      
      <Sidebar 
        currentModel={modelTier} 
        setModel={setModelTier} 
        isOpen={isSidebarOpen} 
        onClearHistory={clearHistory}
      />

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col h-full relative w-full">
        
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-4 md:px-6 bg-[#0B0C10]/95 backdrop-blur z-20 shrink-0">
          <div className="flex items-center gap-3 md:gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden text-gray-400 hover:text-white p-1"
              aria-label="Toggle Menu"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${modelTier === ModelTier.ARCHITECT ? 'bg-neon-pink shadow-[0_0_8px_#F05D5E]' : 'bg-neon-cyan shadow-[0_0_8px_#66FCF1]'}`}></div>
                <span className="font-mono text-xs md:text-sm tracking-wide text-gray-300">
                    {modelTier === ModelTier.ARCHITECT ? 'ARCHITECT v8.0' : 'SPEED v8.0'}
                </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-xs text-neon-blue font-mono hidden sm:flex bg-neon-blue/10 px-2 py-1 rounded">
                <CheckCircle2 size={12} />
                <span className="hidden lg:inline">WORKBENCH:</span> READY
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-3 md:p-8 scroll-smooth w-full">
          <div className="max-w-5xl mx-auto w-full">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {isLoading && messages[messages.length-1].isThinking && (
               <div className="flex items-center gap-3 ml-2 md:ml-12 mb-6 text-neon-pink/80 animate-pulse">
                  <CurrentPhaseIcon size={16} className="animate-spin-slow" />
                  <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest truncate">
                    {THINKING_PHASES[thinkingPhase].text}
                  </span>
               </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="p-3 md:p-6 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10] to-transparent z-20 shrink-0">
          <div className="max-w-4xl mx-auto relative group">
            
            <div className={`
                relative bg-[#1F2833] rounded-xl border border-gray-700 shadow-2xl transition-all duration-300
                ${isLoading ? 'opacity-90' : 'group-hover:border-gray-500 group-focus-within:border-neon-cyan/50 group-focus-within:shadow-[0_0_20px_rgba(102,252,241,0.05)]'}
            `}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask for architecture, TDD specs, or live code..."
                className="w-full bg-transparent text-gray-100 p-3 md:p-4 pr-14 md:pr-32 max-h-48 md:max-h-60 min-h-[50px] md:min-h-[60px] resize-none outline-none font-sans text-sm md:text-base placeholder:text-gray-600"
                rows={1}
                disabled={isLoading}
              />

              <div className="absolute bottom-2 md:bottom-3 right-2 md:right-3 flex items-center gap-2">
                 <div className="hidden sm:flex items-center gap-2">
                    <button className="p-2 text-gray-500 hover:text-neon-cyan transition-colors rounded-lg hover:bg-gray-800" title="Attach Context">
                        <Paperclip size={18} />
                    </button>
                    <button className="p-2 text-gray-500 hover:text-neon-cyan transition-colors rounded-lg hover:bg-gray-800" title="Voice Input">
                        <Mic size={18} />
                    </button>
                    <div className="h-6 w-px bg-gray-700 mx-1"></div>
                 </div>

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
            
            <div className="hidden md:block text-center mt-3 text-[10px] text-gray-600 font-mono">
                Running <span className="text-neon-purple">NeuroCode v8.0 Core</span> • Holographic Workbench Active
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}

export default App;