
import React, { useState } from 'react';
import { TranscriptionResult } from '../types';
import { generateSpeech } from '../services/gemini';

interface TranscriptionViewProps {
  result: TranscriptionResult;
  onReset: () => void;
}

export const TranscriptionView: React.FC<TranscriptionViewProps> = ({ result, onReset }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTTS = async () => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      await generateSpeech(result.text);
    } catch (err) {
      console.error(err);
      alert("Failed to play audio.");
    } finally {
      setIsSpeaking(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8 backdrop-blur-sm space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row items-start justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest bg-indigo-500 text-white">
               TRANSCRIPTION COMPLETE
             </div>
             <span className="text-slate-500 text-sm font-mono">LANG: {result.language.toUpperCase()}</span>
          </div>
          <h2 className="text-4xl font-black text-white leading-tight">
            Voice Decoded
          </h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={copyToClipboard}
            className="bg-slate-700 hover:bg-slate-600 px-4 py-3 rounded-2xl text-sm font-bold text-white transition-all flex items-center gap-2"
          >
            <i className={`fas ${copied ? 'fa-check text-emerald-400' : 'fa-copy'}`}></i>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button 
            onClick={onReset}
            className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-2xl text-sm font-bold text-white transition-all flex items-center gap-2"
          >
            <i className="fas fa-redo"></i>
            New
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-700/50 relative group">
          <div className="absolute top-4 right-4 text-xs font-mono text-slate-500 uppercase tracking-widest">Output Content</div>
          <p className="text-xl text-slate-200 leading-relaxed font-medium pt-4">
            "{result.text}"
          </p>
          
          <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-800">
            <div className="flex items-center gap-4">
               <button 
                 onClick={handleTTS}
                 disabled={isSpeaking}
                 className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg ${isSpeaking ? 'bg-indigo-500/50 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20 active:scale-95'}`}
               >
                 <i className={`fas ${isSpeaking ? 'fa-spinner fa-spin' : 'fa-play'}`}></i>
                 {isSpeaking ? 'Speaking...' : 'Listen to Output'}
               </button>
               <span className="text-xs text-slate-500 flex items-center gap-2">
                  <i className="fas fa-waveform text-indigo-400"></i>
                  Powered by Gemini 2.5 Neural Voice
               </span>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-xs text-slate-500 uppercase font-bold">Accuracy Index</span>
               <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${result.confidence * 100}%` }}></div>
               </div>
               <span className="text-xs font-mono text-emerald-400">{(result.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-globe text-indigo-400"></i>
                Linguistics
              </h4>
              <p className="text-slate-300 text-sm">
                The model identified the speaker's language as <span className="text-indigo-400 font-bold">{result.language}</span> with high semantic confidence.
              </p>
           </div>
           <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-brain text-indigo-400"></i>
                Processing
              </h4>
              <p className="text-slate-300 text-sm">
                Gemini 3 Flash utilized multimodal audio-to-token mapping for zero-latency transcription.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};
