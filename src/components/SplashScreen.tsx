import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

export const SplashScreen = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-cosmic-black flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative"
      >
        <div className="w-24 h-24 rounded-3xl bg-linear-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-purple-500/40">
          <Sparkles className="w-12 h-12 text-white animate-pulse" />
        </div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-4 border-2 border-dashed border-purple-500/20 rounded-full"
        />
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-8 text-center"
      >
        <h1 className="text-3xl font-bold tracking-tighter text-gradient">Fahri AI</h1>
        <p className="text-white/40 text-sm mt-2 font-medium tracking-widest uppercase">Futuristic Intelligence</p>
      </motion.div>

      <div className="absolute bottom-12 w-48 h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-full h-full bg-linear-to-r from-blue-500 to-purple-500"
        />
      </div>
    </motion.div>
  );
};
