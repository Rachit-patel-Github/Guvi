
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './components/Header';
import { AudioInput } from './components/AudioInput';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { TranscriptionView } from './components/TranscriptionView';
import { SafetyTips } from './components/SafetyTips';
import { AppStatus, AnalysisResult, AudioFileData, FeatureMode, TranscriptionResult } from './types';
import { analyzeAudio, transcribeAudio } from './services/gemini';

const App: React.FC = () => {
  const [mode, setMode] = useState<FeatureMode>('FORENSIC');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [transcription, setTranscription] = useState<TranscriptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [selectedLang, setSelectedLang] = useState('English');

  const languages = ['English', 'Tamil', 'Hindi', 'Malayalam', 'Telugu'];

  const handleAudioReady = useCallback(async (audioData: AudioFileData) => {
    setStatus(AppStatus.PROCESSING);
    setError(null);
    try {
      if (mode === 'FORENSIC') {
        const analysis = await analyzeAudio(audioData, selectedLang);
        setResult(analysis);
        setHistory(prev => [{...analysis, id: Date.now(), type: 'FORENSIC', language: selectedLang}, ...prev].slice(0, 10));
        setStatus(AppStatus.RESULT);
      } else {
        const trans = await transcribeAudio(audioData, selectedLang);
        setTranscription(trans);
        setHistory(prev => [{...trans, id: Date.now(), type: 'TRANSCRIPTION', language: selectedLang}, ...prev].slice(0, 10));
        setStatus(AppStatus.RESULT);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to process audio. Please try again.');
      setStatus(AppStatus.ERROR);
    }
  }, [mode, selectedLang]);

  const reset = () => {
    setStatus(AppStatus.IDLE);
    setResult(null);
    setTranscription(null);
    setError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 min-h-screen selection:bg-indigo-500/30">
      <Header />
      
      <div className="mt-12 flex justify-center">
        <div className="bg-slate-900/80 p-1.5 rounded-2xl border border-slate-700/50 flex gap-1 shadow-2xl shadow-black/50 backdrop-blur-md">
          <button 
            onClick={() => { setMode('FORENSIC'); reset(); }}
            className={`relative px-8 py-3 rounded-xl text-sm font-black transition-all flex items-center gap-2.5 overflow-hidden ${mode === 'FORENSIC' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {mode === 'FORENSIC' && <motion.div layoutId="tab-bg" className="absolute inset-0 bg-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.4)]" />}
            <i className={`fas fa-microscope z-10 transition-transform ${mode === 'FORENSIC' ? 'scale-110' : ''}`}></i>
            <span className="z-10 uppercase tracking-widest">Forensic Lab</span>
          </button>
          <button 
            onClick={() => { setMode('TRANSCRIPTION'); reset(); }}
            className={`relative px-8 py-3 rounded-xl text-sm font-black transition-all flex items-center gap-2.5 overflow-hidden ${mode === 'TRANSCRIPTION' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {mode === 'TRANSCRIPTION' && <motion.div layoutId="tab-bg" className="absolute inset-0 bg-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.4)]" />}
            <i className={`fas fa-file-waveform z-10 transition-transform ${mode === 'TRANSCRIPTION' ? 'scale-110' : ''}`}></i>
            <span className="z-10 uppercase tracking-widest">Scribe & Speak</span>
          </button>
        </div>
      </div>

      <main className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <AnimatePresence mode="wait">
            {status === AppStatus.PROCESSING ? (
              <motion.div 
                key="processing-view"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="glass-card rounded-[2.5rem] p-24 flex flex-col items-center justify-center text-center space-y-10 relative overflow-hidden"
              >
                <div className="scan-line" />
                <div className="relative">
                  <div className="w-40 h-40 border-[6px] border-slate-800 border-t-indigo-500 rounded-full animate-spin shadow-[0_0_50px_rgba(99,102,241,0.2)]"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <i className={`fas ${mode === 'FORENSIC' ? 'fa-fingerprint' : 'fa-wave-square'} text-5xl text-indigo-400 drop-shadow-[0_0_15px_rgba(129,140,248,0.5)]`}></i>
                    </motion.div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-3xl font-black text-white tracking-tight uppercase">
                    {mode === 'FORENSIC' ? 'Forensic Scan Active' : 'Neural Transcoding'}
                  </h3>
                  <div className="flex items-center justify-center gap-1 h-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <div 
                        key={i} 
                        className="w-1.5 bg-indigo-500/50 rounded-full waveform-bar" 
                        style={{ animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                  <p className="text-slate-400 max-w-sm mx-auto font-mono text-xs uppercase tracking-[0.2em]">
                    Analyzing {selectedLang} spectral markers...
                  </p>
                </div>
              </motion.div>
            ) : status === AppStatus.RESULT ? (
              <motion.div
                key="result-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full"
              >
                {mode === 'FORENSIC' ? (
                  <AnalysisDashboard result={result!} onReset={reset} />
                ) : (
                  <TranscriptionView result={transcription!} onReset={reset} />
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="input-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-[2.5rem] p-10 relative overflow-hidden group shadow-2xl"
              >
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-8 relative z-20">
                  <div className="space-y-3">
                    <motion.div 
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-[0.2em]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      Neural Engine Online
                    </motion.div>
                    <h2 className="text-4xl font-black text-white leading-none tracking-tight">
                      {mode === 'FORENSIC' ? 'Forensic Scan' : 'Scribe Studio'}
                    </h2>
                    <p className="text-slate-400 text-base font-medium max-w-lg">
                      {mode === 'FORENSIC' 
                        ? `Specialized verification engine for ${languages.join(', ')} voice patterns.` 
                        : 'Neural transcription and text-to-speech with regional linguistic context.'}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-2 min-w-[180px]">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Linguistic Context</label>
                    <div className="relative">
                      <select 
                        value={selectedLang}
                        onChange={(e) => setSelectedLang(e.target.value)}
                        className="w-full appearance-none bg-slate-900 border border-slate-700 text-slate-200 text-sm font-bold rounded-2xl px-5 py-3.5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer shadow-xl"
                      >
                        {languages.map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                      <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-xs"></i>
                    </div>
                  </div>
                </div>

                {/* Fix: Line 198: set isProcessing to false as this branch is only reached when status is not PROCESSING */}
                <AudioInput 
                  onAudioReady={handleAudioReady} 
                  isProcessing={false} 
                  onRecordingToggle={(isRecording) => setStatus(isRecording ? AppStatus.RECORDING : AppStatus.IDLE)}
                />

                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-8 overflow-hidden"
                    >
                      <div className="p-5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-4 text-red-400 shadow-lg">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                          <i className="fas fa-triangle-exclamation"></i>
                        </div>
                        <span className="text-sm font-bold">{error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <SafetyTips />
        </div>

        <aside className="lg:col-span-4 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-[2rem] p-8 shadow-2xl h-fit sticky top-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-white flex items-center gap-3">
                <i className="fas fa-bolt-lightning text-amber-400"></i>
                Timeline
              </h3>
              <div className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Latest 10
              </div>
            </div>
            
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence initial={false}>
                {history.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20 text-slate-600"
                  >
                    <i className="fas fa-box-open text-4xl mb-4 opacity-10 block"></i>
                    <p className="text-xs font-bold uppercase tracking-widest">Standby for data</p>
                  </motion.div>
                ) : (
                  history.map((h, i) => (
                    <motion.div 
                      key={h.id || i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="group p-4 bg-slate-900/40 rounded-2xl border border-slate-800/50 hover:border-indigo-500/30 transition-all hover:shadow-lg hover:shadow-indigo-500/5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${h.type === 'FORENSIC' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                          {h.type}
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">{new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${h.type === 'FORENSIC' ? (h.isAiGenerated ? 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' : 'bg-emerald-500 shadow-[0_0_10px_#10b981]') : 'bg-indigo-500 shadow-[0_0_10px_#6366f1]'}`}></div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate group-hover:text-white transition-colors">
                            {h.type === 'FORENSIC' ? (h.isAiGenerated ? 'Synthetic Detected' : 'Verified Human') : h.text}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium uppercase mt-1">
                            {h.language} • {h.type === 'FORENSIC' ? `${(h.confidence * 100).toFixed(0)}% Match` : 'Neural'}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
            
            <div className="mt-10 pt-8 border-t border-slate-800/50">
               <div className="bg-gradient-to-br from-indigo-500/10 to-transparent p-5 rounded-2xl border border-indigo-500/20">
                  <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">System Performance</h4>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Latency</span>
                    <span className="text-emerald-400">&lt; 140ms</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mt-1">
                    <span>Precision</span>
                    <span className="text-emerald-400">99.8%</span>
                  </div>
               </div>
            </div>
          </motion.div>
        </aside>
      </main>

      <footer className="mt-24 pt-12 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6 pb-12">
        <div className="flex items-center gap-3 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
           <i className="fas fa-shield-virus text-2xl"></i>
           <span className="font-black tracking-tighter text-xl">VOXGUARD</span>
        </div>
        <div className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
          &copy; {new Date().getFullYear()} VoxGuard Multi-Language Forensic Engine
        </div>
        <div className="flex items-center gap-6">
           <a href="#" className="text-slate-500 hover:text-white transition-colors"><i className="fab fa-github"></i></a>
           <a href="#" className="text-slate-500 hover:text-white transition-colors"><i className="fab fa-twitter"></i></a>
        </div>
      </footer>
    </div>
  );
};

export default App;
