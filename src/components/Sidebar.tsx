import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  Settings, 
  Info, 
  Trash2, 
  X, 
  MessageSquare,
  Search,
  Plus
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onClearChat: () => void;
  history: any[];
  onSelectHistory: (id: string) => void;
  onNewChat: () => void;
}

export const Sidebar = ({ 
  isOpen, 
  onClose, 
  onClearChat, 
  history, 
  onSelectHistory,
  onNewChat
}: SidebarProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-80 glass-dark border-r border-white/10 z-50 flex flex-col"
          >
            <div className="p-6 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-blue-600 to-purple-600 flex items-center justify-center">
                  <span className="font-bold text-sm">F</span>
                </div>
                <h2 className="font-bold text-lg tracking-tight">Fahri AI</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              <button 
                onClick={() => { onNewChat(); onClose(); }}
                className="w-full py-3 px-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all flex items-center gap-3 group"
              >
                <Plus className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">Chat Baru</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
              <div className="text-[10px] uppercase tracking-widest text-white/30 font-bold px-2 py-2 flex items-center gap-2">
                <History className="w-3 h-3" /> Riwayat Chat
              </div>
              
              {history.length === 0 ? (
                <div className="text-center py-8 text-white/20 text-xs italic">
                  Belum ada riwayat chat
                </div>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { onSelectHistory(item.id); onClose(); }}
                    className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors flex items-center gap-3 group"
                  >
                    <MessageSquare className="w-4 h-4 text-white/30 group-hover:text-purple-400" />
                    <span className="text-sm text-white/60 truncate">{item.title}</span>
                  </button>
                ))
              )}
            </div>

            <div className="p-4 border-t border-white/5 space-y-1">
              <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-white/60 text-sm">
                <Search className="w-4 h-4" /> Cari Chat
              </button>
              <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-white/60 text-sm">
                <Settings className="w-4 h-4" /> Pengaturan
              </button>
              <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-white/60 text-sm">
                <Info className="w-4 h-4" /> Tentang AI
              </button>
              <button 
                onClick={() => { onClearChat(); onClose(); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 transition-colors text-red-400 text-sm mt-2"
              >
                <Trash2 className="w-4 h-4" /> Hapus Semua Chat
              </button>
            </div>

            <div className="p-6 text-[10px] text-white/20 text-center">
              Fahri AI v1.0.0 &bull; Powered by Gemini
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
