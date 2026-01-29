
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AudioFileData } from '../types';

interface AudioInputProps {
  onAudioReady: (data: AudioFileData) => void;
  isProcessing: boolean;
  onRecordingToggle: (isRecording: boolean) => void;
}

export const AudioInput: React.FC<AudioInputProps> = ({ onAudioReady, isProcessing, onRecordingToggle }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const getSupportedMimeType = () => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/aac'
    ];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return '';
  };

  const startRecording = async () => {
    setIsRequestingPermission(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRequestingPermission(false);
      
      const mimeType = getSupportedMimeType();
      const options = mimeType ? { mimeType } : {};
      
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const finalMimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMimeType });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          onAudioReady({
            name: `Rec-${new Date().getTime()}.${finalMimeType.split('/')[1].split(';')[0]}`,
            size: blob.size,
            type: finalMimeType,
            base64
          });
        };
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      onRecordingToggle(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      setIsRequestingPermission(false);
      console.error("Microphone access error:", err);
      
      let errorMsg = "Microphone access denied.";
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = "Microphone blocked. Please check your browser address bar to allow permission.";
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = "No microphone found on this device.";
      }
      
      alert(errorMsg);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      onRecordingToggle(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("File too large. Max size is 10MB.");
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      onAudioReady({
        name: file.name,
        size: file.size,
        type: file.type,
        base64
      });
    };
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-20">
      <motion.div 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="relative overflow-hidden group"
      >
        <input 
          type="file" 
          accept="audio/*" 
          onChange={handleFileUpload}
          disabled={isProcessing || isRecording || isRequestingPermission}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
        />
        <div className="h-full p-10 border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center transition-all group-hover:border-indigo-500/50 group-hover:bg-indigo-500/5 shadow-inner">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors">
            <i className="fas fa-cloud-arrow-up text-3xl text-slate-500 group-hover:scale-110 transition-transform"></i>
          </div>
          <p className="text-base font-black text-white uppercase tracking-widest">Import Asset</p>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">WAV, MP3, M4A | MAX 10MB</p>
        </div>
      </motion.div>

      <motion.div 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="relative"
      >
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing || isRequestingPermission}
          className={`w-full h-full p-10 border-2 rounded-3xl flex flex-col items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-inner
            ${isRecording 
              ? 'border-red-500/40 bg-red-500/10' 
              : isRequestingPermission
                ? 'border-indigo-500/40 bg-indigo-500/10'
                : 'border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5'}`}
        >
          <div className="relative flex items-center justify-center mb-5">
            <AnimatePresence>
              {(isRecording || isRequestingPermission) && (
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0.3 }}
                  exit={{ scale: 2, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className={`absolute w-12 h-12 rounded-full ${isRecording ? 'bg-red-500' : 'bg-indigo-500'}`}
                />
              )}
            </AnimatePresence>
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${isRecording ? 'bg-red-500 text-white' : isRequestingPermission ? 'bg-indigo-500 text-white animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
              <i className={`fas ${isRecording ? 'fa-stop' : isRequestingPermission ? 'fa-spinner fa-spin' : 'fa-microphone'} text-3xl`}></i>
            </div>
          </div>
          <p className="text-base font-black text-white uppercase tracking-widest">
            {isRecording ? 'Terminate Capture' : isRequestingPermission ? 'Allow Microphone' : 'Initiate Recording'}
          </p>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">
            {isRecording ? `TIME: ${formatTime(recordingTime)}` : isRequestingPermission ? 'WAITING FOR PROMPT...' : 'REAL-TIME AUDIO BUFFER'}
          </p>
        </button>
      </motion.div>
    </div>
  );
};
