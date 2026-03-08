
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Intent, NLPResult } from "../types";

// Note: process.env.API_KEY is pre-configured
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function processVoiceCommand(text: string, currentBalance: number): Promise<NLPResult> {
  const prompt = `Interpret the following voice command for a personal finance app: "${text}". 
  The current user balance is ${currentBalance}.
  Categorize the intent and extract relevant data (amount, category, description).
  Categories should be simple like: Food, Shopping, Transport, Housing, Salary, Freelance, Entertainment, Utilities.
  If the user is asking a question, provide a helpful AI response.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          intent: {
            type: Type.STRING,
            description: "One of: ADD_EXPENSE, ADD_INCOME, SET_BUDGET, QUERY_BALANCE, QUERY_SPENDING, UNKNOWN",
          },
          data: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              category: { type: Type.STRING },
              description: { type: Type.STRING },
              timeframe: { type: Type.STRING },
            }
          },
          aiResponse: {
            type: Type.STRING,
            description: "A friendly spoken confirmation or answer to the user's query."
          }
        },
        required: ["intent", "aiResponse"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as NLPResult;
  } catch (e) {
    return {
      intent: Intent.UNKNOWN,
      data: {},
      aiResponse: "I'm sorry, I couldn't understand that command."
    };
  }
}

export async function speakResponse(text: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(
        decodeBase64(base64Audio),
        audioContext,
        24000,
        1
      );
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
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
}
