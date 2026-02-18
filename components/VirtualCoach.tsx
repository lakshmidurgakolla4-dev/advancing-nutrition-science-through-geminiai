
import React, { useState, useRef, useEffect } from 'react';
import { coachChat } from '../geminiService';
import { Message, AIConfig } from '../types';

interface VirtualCoachProps {
  config: AIConfig;
}

const STORAGE_KEY = 'nutriai_coach_history';

const VirtualCoach: React.FC<VirtualCoachProps> = ({ config }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getGreeting = (): Message => ({
    role: 'model',
    text: "Welcome back to your precision nutrition session. I'm your NutriAI Coach. I integrate metabolic science with personalized lifestyle data to help you reach your peak. What scientific nutrition questions can I answer for you today?",
    timestamp: new Date()
  });

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const restored = parsed.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }));
          setMessages(restored);
        } else {
          setMessages([getGreeting()]);
        }
      } catch (e) {
        console.error("Failed to parse chat history", e);
        setMessages([getGreeting()]);
      }
    } else {
      setMessages([getGreeting()]);
    }
  }, []);

  // Single source of truth for persistence
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const deleteMessage = (index: number) => {
    setMessages(prev => {
      const next = prev.filter((_, i) => i !== index);
      // If the list is now empty, reset to greeting
      return next.length === 0 ? [getGreeting()] : next;
    });
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMessage: Message = { role: 'user', text, timestamp: new Date() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      const history = updatedMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const stream = await coachChat(history, text, config);
      let fullResponse = '';
      
      setMessages(prev => [...prev, { role: 'model', text: '', timestamp: new Date() }]);

      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullResponse;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Coach Chat Error:", error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "I'm having trouble connecting to the intelligence core right now. Please try again in a moment.", 
        timestamp: new Date() 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-14rem)] min-h-[600px] animate-in slide-in-from-bottom-8 duration-700">
      <div className="bg-slate-900 text-white rounded-t-3xl p-6 flex items-center justify-between border-b border-white/10 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-emerald-500/30">
              🧬
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-slate-900 rounded-full"></div>
          </div>
          <div>
            <h2 className="font-bold text-lg leading-none mb-1">NutriAI Clinical Expert</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Generative Intelligence Active</span>
            </div>
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 space-y-8 bg-white border-x border-slate-200 scroll-smooth custom-scrollbar"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-4 opacity-50">
            <div className="w-12 h-12 border-4 border-slate-100 border-t-slate-300 rounded-full animate-spin"></div>
            <p className="font-black text-xs uppercase tracking-[0.2em]">Ready for Consultation...</p>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={`${i}-${m.timestamp.getTime()}`} className={`flex flex-col group ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className="flex items-start gap-3 max-w-[85%]">
                {m.role === 'model' && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pt-2 shrink-0">
                    <button 
                      onClick={() => deleteMessage(i)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete this message"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                )}
                
                <div 
                  className={`p-6 rounded-[2rem] shadow-sm ${
                    m.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-tr-none shadow-emerald-100' 
                      : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none'
                  }`}
                >
                  <div className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{m.text}</div>
                </div>

                {m.role === 'user' && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pt-2 shrink-0">
                    <button 
                      onClick={() => deleteMessage(i)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete this message"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2 px-4">
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )
        ))}
        
        {isTyping && (
          <div className="flex items-start">
            <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] rounded-tl-none flex gap-1.5 items-center">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-100"></div>
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-200"></div>
              <span className="ml-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Analyzing...</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-b-3xl border border-slate-200 p-6 shadow-inner">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="flex gap-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isTyping}
            placeholder="Ask your clinical nutrition question..."
            className="flex-1 bg-slate-50 border border-slate-200 px-8 py-5 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:opacity-50 font-bold text-slate-700 placeholder:text-slate-300"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="bg-slate-900 hover:bg-black text-white px-10 rounded-2xl font-black transition-all disabled:opacity-50 flex items-center justify-center shadow-lg active:scale-95 group relative overflow-hidden"
          >
            <div className="relative z-10 flex items-center gap-2">
              <span>Send</span>
              <svg className={`w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
          </button>
        </form>
      </div>
    </div>
  );
};

export default VirtualCoach;
