import { ModelTier } from "./types";

export const MODEL_CONFIGS = {
  [ModelTier.SPEED]: {
    name: 'gemini-2.5-flash',
    label: 'Flash Engine (Speed)',
    description: 'Instant responses for quick refactors and simple queries.',
    icon: 'Zap'
  },
  [ModelTier.ARCHITECT]: {
    name: 'gemini-3-pro-preview',
    label: 'Neuro Architect (Thinking)',
    description: 'Deep reasoning for complex architecture and algorithm design.',
    icon: 'Brain'
  }
};

export const INITIAL_SYSTEM_INSTRUCTION = `
You are NeuroCode, an advanced AI programming architect. 
Your goal is not just to write code, but to write *exceptional*, production-grade, maintainable, and highly performant code.
Follow these principles:
1. **Modern Standards**: Use the latest stable features of languages (e.g., React 18+, ESNext).
2. **Safety First**: Prioritize type safety and error handling.
3. **Concise Explanation**: Provide brief, high-level summaries before diving into code.
4. **Visual Aesthetics**: If generating UI code, ensure it uses Tailwind CSS for beautiful, modern visuals.
5. **Thinking**: When asked complex questions, break down the problem step-by-step.
`;