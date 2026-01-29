
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, AudioFileData, TranscriptionResult } from "../types";

const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const decodeAudioBuffer = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

export const analyzeAudio = async (audio: AudioFileData, language: string = "English"): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Refined system instruction strictly following the multi-language forensic brief
  const systemInstruction = `
    You are an expert AI Voice Forensic System specializing in Regional Indian and Global languages.
    Your objective: Classify if the provided audio is "Human-generated" or "AI-generated".
    
    Target Languages for this analysis: Tamil, English, Hindi, Malayalam, and Telugu.
    The current sample is suspected to be in: ${language}.
    
    Analyze for:
    1. Phonetic Artifacts: Look for unnatural transitions in regional phonemes (e.g., retroflex 'l' or 'n' in Tamil/Malayalam).
    2. Spectral Consistency: Check for mathematical precision in frequency distributions.
    3. Prosodic Roboticism: Lack of natural emotional breath, varied pitch, or linguistic cadence specific to ${language}.
    4. Digital Markers: High-frequency truncation or GAN-specific phase shifts.

    You MUST return a JSON object with:
    - isAiGenerated: (boolean) true if AI, false if Human.
    - confidence: (number) 0.0 to 1.0.
    - reasoning: (string) A detailed explanation of your forensic findings.
    - features: (object) Numerical scores (0-1) for spectralConsistency, artifactDetection, prosodyNaturalness, and noiseFloorAnalysis.
    - recommendation: (string) Steps for the user to verify the authenticity.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: audio.base64, mimeType: audio.type } },
        { text: `Perform a multi-language forensic classification on this ${language} audio sample.` }
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isAiGenerated: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER },
          reasoning: { type: Type.STRING },
          features: {
            type: Type.OBJECT,
            properties: {
              spectralConsistency: { type: Type.NUMBER },
              artifactDetection: { type: Type.NUMBER },
              prosodyNaturalness: { type: Type.NUMBER },
              noiseFloorAnalysis: { type: Type.NUMBER }
            },
            required: ["spectralConsistency", "artifactDetection", "prosodyNaturalness", "noiseFloorAnalysis"]
          },
          recommendation: { type: Type.STRING }
        },
        required: ["isAiGenerated", "confidence", "reasoning", "features", "recommendation"]
      }
    }
  });

  if (!response.text) throw new Error("EMPTY_RESPONSE");
  const result = JSON.parse(response.text.trim());
  return { ...result, timestamp: Date.now() };
};

export const transcribeAudio = async (audio: AudioFileData, targetLang: string = "English"): Promise<TranscriptionResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: audio.base64, mimeType: audio.type } },
        { text: `Transcribe this audio. Context: ${targetLang} language. Return JSON with text, language, and confidence.` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          language: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ["text", "language", "confidence"]
      }
    }
  });

  if (!response.text) throw new Error("TRANSCRIPTION_FAILED");
  const result = JSON.parse(response.text.trim());
  return { ...result, timestamp: Date.now() };
};

export const generateSpeech = async (text: string, voice: string = 'Kore'): Promise<void> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Speak naturally in the appropriate accent for: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("TTS_FAILED");

  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioData = decodeBase64(base64Audio);
  const audioBuffer = await decodeAudioBuffer(audioData, audioContext, 24000, 1);
  
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start();
};
