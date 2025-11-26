import { GoogleGenAI } from "@google/genai";
import { ModelTier, ChatMessage, Role } from "../types";
import { MODEL_CONFIGS, INITIAL_SYSTEM_INSTRUCTION } from "../constants";

// Initialize the API client
// Note: In a real production app, you might want to handle this initialization more robustly
// but for this structure, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const streamCompletion = async (
  messages: ChatMessage[],
  modelTier: ModelTier,
  contextSnippets: string[]
) => {
  
  const modelName = MODEL_CONFIGS[modelTier].name;
  
  // Construct the history. 
  // We map our ChatMessage type to the SDK's expected format.
  // Note: The SDK Chat history usually expects 'user' and 'model'.
  // We filter out the initial system greeting if it's the first message to ensure proper conversation flow (User first).
  const historyMessages = messages.slice(0, -1);
  const history = historyMessages
    .filter((msg, index) => !(index === 0 && msg.role === Role.MODEL)) // robust fix for history
    .map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

  const lastMessage = messages[messages.length - 1].content;

  // Enhance prompt with context snippets if available
  let finalPrompt = lastMessage;
  if (contextSnippets.length > 0) {
    finalPrompt = `
    [CONTEXT FILES START]
    ${contextSnippets.join('\n\n')}
    [CONTEXT FILES END]
    
    Based on the context above and your general knowledge:
    ${lastMessage}
    `;
  }

  const config: any = {
    systemInstruction: INITIAL_SYSTEM_INSTRUCTION,
  };

  // Enable Thinking Config for the Architect model (Gemini 3 Pro)
  if (modelTier === ModelTier.ARCHITECT) {
    config.thinkingConfig = { thinkingBudget: 2048 }; 
  }

  const chat = ai.chats.create({
    model: modelName,
    config: config,
    history: history,
  });

  // Use sendMessageStream for real-time feedback
  return await chat.sendMessageStream({ message: finalPrompt });
};