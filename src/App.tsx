import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Sparkles, Trash2, Search, Share2, Plus } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { CosmicBackground } from './components/CosmicBackground';
import { ChatBubble } from './components/ChatBubble';
import { ChatInput } from './components/ChatInput';
import { Sidebar } from './components/Sidebar';
import { SplashScreen } from './components/SplashScreen';
import confetti from 'canvas-confetti';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  imageUrl?: string;
}

interface ChatHistory {
  id: string;
  title: string;
  messages: Message[];
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ChatHistory[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    
    // Load history from localStorage
    const savedHistory = localStorage.getItem('fahri_ai_history');
    if (savedHistory) {
      const parsed = JSON.parse(savedHistory);
      setHistory(parsed.map((h: any) => ({
        ...h,
        messages: h.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
      })));
    }

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const saveToHistory = (newMessages: Message[]) => {
    if (newMessages.length === 0) return;

    const title = newMessages[0].text.slice(0, 30) + (newMessages[0].text.length > 30 ? '...' : '');
    
    setHistory(prev => {
      let updated;
      if (currentChatId) {
        updated = prev.map(h => h.id === currentChatId ? { ...h, messages: newMessages } : h);
      } else {
        const newId = Date.now().toString();
        setCurrentChatId(newId);
        updated = [{ id: newId, title, messages: newMessages }, ...prev];
      }
      localStorage.setItem('fahri_ai_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSend = async (text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const isImageRequest = text.toLowerCase().startsWith('/image') || 
                          text.toLowerCase().includes('buatkan gambar') || 
                          text.toLowerCase().includes('generate image');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      if (isImageRequest) {
        const prompt = text.replace(/^\/image\s*/i, '').replace(/buatkan gambar/i, '').replace(/generate image/i, '').trim() || "A futuristic cosmic landscape";
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: `Generate a high-quality, detailed image of: ${prompt}` }],
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });

        let imageUrl = '';
        let responseText = `Ini adalah gambar yang saya buat untuk: "${prompt}"`;

        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          } else if (part.text) {
            responseText = part.text;
          }
        }

        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: responseText,
          imageUrl: imageUrl,
          timestamp: new Date(),
        };

        const finalMessages = [...newMessages, aiMessage];
        setMessages(finalMessages);
        saveToHistory(finalMessages);
      } else {
        const response = await ai.models.generateContent({
          model: "gemini-3.1-pro-preview",
          contents: newMessages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
          })),
          config: {
            systemInstruction: "Anda adalah Fahri AI, asisten AI futuristik yang cerdas, sopan, dan membantu. Gunakan bahasa Indonesia yang modern dan mudah dimengerti. Berikan jawaban yang detail dan solutif. Jika pengguna meminta gambar, arahkan mereka untuk menggunakan perintah /image atau katakan 'buatkan gambar'.",
          }
        });

        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: response.text || "Maaf, saya tidak bisa memproses permintaan tersebut.",
          timestamp: new Date(),
        };

        const finalMessages = [...newMessages, aiMessage];
        setMessages(finalMessages);
        saveToHistory(finalMessages);
      }

      if (text.toLowerCase().includes('selamat') || text.toLowerCase().includes('hebat')) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#3b82f6', '#6d28d9', '#bc13fe']
        });
      }
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Terjadi kesalahan koneksi atau limitasi API. Pastikan API Key sudah terpasang dengan benar.",
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChatId(null);
  };

  const handleSelectHistory = (id: string) => {
    const chat = history.find(h => h.id === id);
    if (chat) {
      setMessages(chat.messages);
      setCurrentChatId(chat.id);
    }
  };

  const handleClearAll = () => {
    setMessages([]);
    setHistory([]);
    setCurrentChatId(null);
    localStorage.removeItem('fahri_ai_history');
  };

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden">
      <AnimatePresence>
        {showSplash && <SplashScreen />}
      </AnimatePresence>

      <CosmicBackground />

      {/* Header */}
      <header className="h-16 glass border-b border-white/5 flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 hover:bg-white/5 rounded-xl transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex flex-col">
            <h1 className="font-bold text-lg tracking-tight text-gradient">Fahri AI</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-white/40 font-medium uppercase tracking-widest">Online</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleNewChat}
            className="p-2 hover:bg-white/5 rounded-xl transition-colors text-white/60"
            title="Chat Baru"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white/5 rounded-xl transition-colors text-white/60">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth"
      >
        <div className="max-w-4xl mx-auto">
          {messages.length === 0 && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-20 h-20 rounded-3xl bg-linear-to-tr from-blue-600 to-purple-600 flex items-center justify-center mb-6 shadow-2xl shadow-purple-500/20 animate-float">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Halo! Saya Fahri AI</h2>
              <p className="text-white/40 max-w-md text-sm leading-relaxed">
                Asisten AI futuristik Anda. Saya bisa membantu coding, belajar, 
                meringkas teks, atau sekadar mengobrol. Apa yang bisa saya bantu hari ini?
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-10 w-full max-w-lg">
                {[
                  "Jelaskan cara kerja Quantum Computing",
                  "Bantu saya membuat resep Nasi Goreng",
                  "Tuliskan kode Python untuk sorting",
                  "Berikan ide bisnis untuk mahasiswa"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="p-4 text-left glass-dark rounded-2xl hover:bg-white/5 border-white/5 hover:border-purple-500/30 transition-all text-xs text-white/60"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <ChatBubble 
              message={{ 
                id: 'loading', 
                role: 'model', 
                text: '', 
                timestamp: new Date() 
              }} 
              isTyping 
            />
          )}
        </div>
      </main>

      {/* Input Area */}
      <ChatInput onSend={handleSend} disabled={isLoading} />

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        onClearChat={handleClearAll}
        history={history}
        onSelectHistory={handleSelectHistory}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
