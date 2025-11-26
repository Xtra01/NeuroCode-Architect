export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export enum ModelTier {
  SPEED = 'speed', // gemini-2.5-flash
  ARCHITECT = 'architect' // gemini-3-pro-preview with thinking
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  isThinking?: boolean; // For architect mode visual cues
}

export interface CodeSnippet {
  id: string;
  name: string;
  language: string;
  content: string;
}

export interface GenerationConfig {
  temperature?: number;
  topK?: number;
  topP?: number;
  maxOutputTokens?: number;
}