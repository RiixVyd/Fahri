import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Sparkles, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

const QUICK_COMMANDS = [
  { label: '/image', text: 'Buatkan gambar tentang...' },
  { label: '/coding', text: 'Bantu saya menulis kode untuk...' },
  { label: '/belajar', text: 'Jelaskan konsep tentang...' },
  { label: '/ringkas', text: 'Ringkaskan teks berikut...' },
  { label: '/ide', text: 'Berikan saya ide kreatif untuk...' },
];

export const ChatInput = ({ onSend, disabled }: ChatInputProps) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showCommands, setShowCommands] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText('');
      setShowCommands(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === '/') {
      setShowCommands(true);
    } else if (text === '') {
      setShowCommands(false);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Voice recognition not supported in this browser.');
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'id-ID';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => prev + ' ' + transcript);
    };

    recognition.start();
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 pb-8">
      <AnimatePresence>
        {showCommands && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full mb-4 left-4 right-4 glass-dark rounded-2xl p-2 border-purple-500/30 overflow-hidden"
          >
            <div className="text-[10px] uppercase tracking-wider text-purple-400 font-bold px-3 py-1 mb-1 flex items-center gap-2">
              <Command className="w-3 h-3" /> Quick Commands
            </div>
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd.label}
                onClick={() => {
                  setText(cmd.text);
                  setShowCommands(false);
                  inputRef.current?.focus();
                }}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 transition-colors text-sm flex items-center gap-3 group"
              >
                <span className="text-purple-400 font-mono font-bold group-hover:text-purple-300">{cmd.label}</span>
                <span className="text-white/50 text-xs">{cmd.text}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <form 
        onSubmit={handleSubmit}
        className="relative flex items-end gap-2 glass-dark p-2 rounded-[2rem] border-white/10 focus-within:border-purple-500/50 transition-all group neon-glow-purple"
      >
        <button
          type="button"
          onClick={startVoiceInput}
          className={`p-3 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'hover:bg-white/5 text-white/40 hover:text-white/70'}`}
        >
          <Mic className="w-5 h-5" />
        </button>

        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value.startsWith('/')) setShowCommands(true);
            else setShowCommands(false);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Tanya Fahri AI sesuatu..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 px-2 resize-none max-h-32 min-h-[44px]"
          rows={1}
          disabled={disabled}
        />

        <button
          type="submit"
          disabled={!text.trim() || disabled}
          className="p-3 rounded-full bg-linear-to-tr from-blue-600 to-purple-600 text-white disabled:opacity-30 disabled:grayscale transition-all hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/20"
        >
          {disabled ? (
            <Sparkles className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>
    </div>
  );
};
