
export interface AnalysisResult {
  isAiGenerated: boolean;
  confidence: number;
  reasoning: string;
  features: {
    spectralConsistency: number;
    artifactDetection: number;
    prosodyNaturalness: number;
    noiseFloorAnalysis: number;
  };
  recommendation: string;
  timestamp: number;
}

export interface TranscriptionResult {
  text: string;
  language: string;
  confidence: number;
  timestamp: number;
}

export interface AudioFileData {
  name: string;
  size: number;
  type: string;
  base64: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export type FeatureMode = 'FORENSIC' | 'TRANSCRIPTION';
