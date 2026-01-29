
import React from 'react';
import { motion } from 'framer-motion';

export const Header: React.FC = () => {
  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-10">
      <div className="flex items-center gap-6">
        <motion.div 
          whileHover={{ rotate: [0, -5, 5, 0] }}
          className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.3)] border border-white/10"
        >
          <i className="fas fa-shield-virus text-white text-3xl"></i>
        </motion.div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none flex items-center gap-1">
            VOX<span className="text-indigo-400 drop-shadow-[0_0_10px_rgba(129,140,248,0.5)]">GUARD</span>
          </h1>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.4em] mt-1.5 opacity-80">AI Forensic Intelligence</p>
        </div>
      </div>

      <div className="flex items-center gap-10">
        <div className="flex items-center gap-4 bg-slate-900/80 px-6 py-3 rounded-2xl border border-slate-700/50 backdrop-blur-md shadow-xl">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 shadow-[0_0_10px_#10b981]"></span>
          </span>
          <span className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">Neural Uplink Active</span>
        </div>
        
        <div className="hidden lg:flex flex-col items-end">
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Version Core</span>
          <span className="text-xs font-mono font-bold text-slate-400">G-3.0-PRECISION</span>
        </div>
      </div>
    </header>
  );
};
