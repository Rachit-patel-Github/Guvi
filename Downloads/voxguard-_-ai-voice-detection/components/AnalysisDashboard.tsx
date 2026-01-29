
import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResult } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis } from 'recharts';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  onReset: () => void;
}

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.6,
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 }
};

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ result, onReset }) => {
  const chartData = [
    { subject: 'Spectral', A: (result.features?.spectralConsistency ?? 0) * 100 },
    { subject: 'Artifacts', A: (result.features?.artifactDetection ?? 0) * 100 },
    { subject: 'Prosody', A: (result.features?.prosodyNaturalness ?? 0) * 100 },
    { subject: 'Noise', A: (result.features?.noiseFloorAnalysis ?? 0) * 100 },
  ];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="glass-card rounded-[2.5rem] p-10 backdrop-blur-xl space-y-10 relative overflow-hidden shadow-2xl"
    >
      <div className="scan-line opacity-20" />
      
      <div className="flex flex-col md:flex-row items-start justify-between gap-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
             <motion.div 
               animate={{ scale: [1, 1.05, 1] }}
               transition={{ duration: 3, repeat: Infinity }}
               className={`px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] border-2 ${result.isAiGenerated ? 'bg-amber-500/10 border-amber-500 text-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]' : 'bg-emerald-500/10 border-emerald-500 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'}`}
             >
               {result.isAiGenerated ? 'Classification: Synthetic Voice' : 'Classification: Verified Human'}
             </motion.div>
             <span className="text-slate-500 text-[10px] font-mono font-bold uppercase tracking-widest bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700/50">Forensic Trace: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
          <h2 className="text-5xl font-black text-white leading-none tracking-tighter pt-2">
            Analysis Report
          </h2>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="bg-slate-800 hover:bg-slate-700 px-8 py-4 rounded-2xl text-xs font-black text-white transition-all flex items-center gap-3 border border-slate-700 shadow-xl uppercase tracking-widest"
        >
          <i className="fas fa-rotate-left"></i>
          Re-Scan
        </motion.button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 items-start">
        <motion.div 
          variants={itemVariants}
          className="xl:col-span-2 glass-card p-8 rounded-[2rem] border border-slate-800/50 relative group"
        >
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Signal Integrity Profile</h3>
             <i className="fas fa-radar text-indigo-500 opacity-50"></i>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Confidence"
                  dataKey="A"
                  stroke={result.isAiGenerated ? '#f59e0b' : '#10b981'}
                  fill={result.isAiGenerated ? '#f59e0b' : '#10b981'}
                  fillOpacity={0.4}
                  animationDuration={1500}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800/50 flex justify-between items-center px-4">
             <div className="space-y-1">
               <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block">Accuracy Factor</span>
               <span className={`text-4xl font-black ${result.isAiGenerated ? 'text-amber-500' : 'text-emerald-500'}`}>
                 {(result.confidence * 100).toFixed(1)}%
               </span>
             </div>
             <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                <i className={`fas ${result.isAiGenerated ? 'fa-robot' : 'fa-user-check'} text-2xl ${result.isAiGenerated ? 'text-amber-500' : 'text-emerald-500'}`}></i>
             </div>
          </div>
        </motion.div>

        <div className="xl:col-span-3 space-y-8">
          <motion.div 
            variants={itemVariants}
            className="bg-slate-900/40 p-10 rounded-[2rem] border border-slate-800/50 relative overflow-hidden group shadow-xl"
          >
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] scale-150 group-hover:opacity-[0.07] transition-opacity">
              <i className="fas fa-fingerprint text-9xl"></i>
            </div>
            <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
              Forensic Reasoning
            </h3>
            <p className="text-slate-200 text-lg leading-relaxed font-medium">
              {result.reasoning}
            </p>
          </motion.div>

          <motion.div 
            variants={itemVariants}
            className="bg-slate-900/20 p-8 rounded-[2rem] border border-slate-800/30 flex items-start gap-6"
          >
            <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-500/20 text-emerald-400">
               <i className="fas fa-shield-halved text-2xl"></i>
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Protocol Recommendation</h3>
              <p className="text-slate-300 text-sm leading-relaxed italic font-medium">
                {result.recommendation}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-2 md:grid-cols-4 gap-6"
      >
        {chartData.map((d, i) => (
          <div key={i} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800/50 text-center hover:border-slate-700 transition-colors shadow-lg">
            <div className="text-[9px] text-slate-500 uppercase font-black mb-2 tracking-[0.2em]">{d.subject} Integrity</div>
            <div className="h-1 bg-slate-800 rounded-full mb-3 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${d.A}%` }}
                 transition={{ duration: 1, delay: i * 0.1 }}
                 className={`h-full ${d.A > 70 ? 'bg-emerald-500' : d.A > 40 ? 'bg-amber-500' : 'bg-red-500'}`}
               />
            </div>
            <div className={`text-xl font-mono font-bold ${d.A > 70 ? 'text-emerald-400' : d.A > 40 ? 'text-amber-400' : 'text-red-400'}`}>
              {d.A.toFixed(0)}%
            </div>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
};
