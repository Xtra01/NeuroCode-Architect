import { GoogleGenAI } from "@google/genai";
import { ModelTier, ChatMessage, Role } from "../types";
import { MODEL_CONFIGS, INITIAL_SYSTEM_INSTRUCTION } from "../constants";

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Resilient Retry Logic (Exponential Backoff)
 * Specifically tuned for 429 Quota Exceeded errors
 */
async function withRetry<T>(
  operation: () => Promise<T>, 
  retries = 3, 
  baseDelay = 2000
): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    // Parse error structure to detect 429s
    const errBody = error.response || error;
    const statusCode = error.status || errBody?.error?.code || 0;
    const msg = error.message || JSON.stringify(error);

    const isRateLimit = statusCode === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
    const isTransient = statusCode === 503 || msg.includes('fetch') || msg.includes('network');

    // If we've run out of retries, throw the error
    if (retries <= 0) {
      if (isRateLimit) {
        // Attach a flag for the UI to display a specific message
        error.isQuotaExceeded = true;
      }
      throw error;
    }
    
    // Only retry transient network errors or rate limits
    if (!isRateLimit && !isTransient) throw error;

    // For rate limits, wait longer (exponential backoff + buffer)
    const delay = isRateLimit ? baseDelay * 2 : baseDelay;
    
    // console.warn(`Retrying API call... Attempts left: ${retries}. Delay: ${delay}ms`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return withRetry(operation, retries - 1, delay * 1.5);
  }
}

export const streamCompletion = async (
  messages: ChatMessage[],
  modelTier: ModelTier,
  contextSnippets: string[]
): Promise<any> => {
  
  const modelName = MODEL_CONFIGS[modelTier].name;
  
  // MINIMIZED CONTEXT FOR TOKEN EFFICIENCY
  // Stripped down to bare essentials to prevent quota exhaustion
  const projectContext = [
    `--- STACK ---`,
    `React 18(CDN), Tailwind`,
    `--- RULES ---`,
    `1.UI:Single HTML file with CDN.`,
    `2.Logic:No 'any'.`,
    `3.Report:Brief.`,
    ...contextSnippets
  ].join('\n');

  const historyMessages = messages.slice(0, -1);
  const history = historyMessages
    .filter((msg, index) => !(index === 0 && msg.role === Role.MODEL))
    .map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

  const lastMessage = messages[messages.length - 1].content;

  const finalPrompt = `
  ${projectContext}
  
  --- REQ ---
  ${lastMessage}
  `;

  const config: any = {
    systemInstruction: INITIAL_SYSTEM_INSTRUCTION,
  };

  // Reduce thinking budget to save tokens if in Architect mode
  if (modelTier === ModelTier.ARCHITECT) {
    config.thinkingConfig = { thinkingBudget: 1024 }; 
  }

  const chat = ai.chats.create({
    model: modelName,
    config: config,
    history: history,
  });

  return await withRetry(() => chat.sendMessageStream({ message: finalPrompt }));
};