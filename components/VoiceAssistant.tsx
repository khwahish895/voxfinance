
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { processVoiceCommand, speakResponse } from '../services/geminiService';
import { Intent, Transaction, Budget } from '../types';

interface VoiceAssistantProps {
  onAddTransaction: (t: Transaction) => void;
  onSetBudget: (b: Budget) => void;
  currentBalance: number;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ 
  onAddTransaction, 
  onSetBudget,
  currentBalance 
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript;
        setTranscript(text);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const startListening = () => {
    setTranscript('');
    setIsListening(true);
    recognitionRef.current?.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  useEffect(() => {
    if (!isListening && transcript.length > 5 && !isProcessing) {
      handleCommand(transcript);
    }
  }, [isListening]);

  const handleCommand = async (text: string) => {
    setIsProcessing(true);
    try {
      const result = await processVoiceCommand(text, currentBalance);
      
      if (result.intent === Intent.ADD_EXPENSE || result.intent === Intent.ADD_INCOME) {
        const tx: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          type: result.intent === Intent.ADD_EXPENSE ? 'expense' : 'income',
          amount: result.data.amount || 0,
          category: result.data.category || 'General',
          description: result.data.description || text,
          date: new Date().toISOString(),
        };
        onAddTransaction(tx);
      } else if (result.intent === Intent.SET_BUDGET) {
        const budget: Budget = {
          category: result.data.category || 'General',
          limit: result.data.amount || 0,
        };
        onSetBudget(budget);
      }

      await speakResponse(result.aiResponse);
      setTranscript(result.aiResponse);
    } catch (error) {
      console.error(error);
      const errorMsg = "Sorry, I had trouble processing that.";
      await speakResponse(errorMsg);
      setTranscript(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-4 border border-indigo-100 transition-all duration-300 transform">
        <div className="flex items-center gap-4">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`p-4 rounded-full transition-all duration-300 ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : isProcessing 
                ? 'bg-gray-100 text-gray-400' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
            }`}
            disabled={isProcessing}
          >
            {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : (isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />)}
          </button>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-indigo-600 mb-1">
              {isListening ? 'Listening...' : isProcessing ? 'Processing...' : 'Vox Assistant'}
            </p>
            <p className="text-gray-600 truncate text-sm italic">
              {transcript || "Try saying 'Spent 50 on coffee'"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
