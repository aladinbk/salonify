import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Scissors, User } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useSalon } from '../contexts/SalonContext';
import { getServices } from '../services/salonService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const ChatBot = () => {
  const { salon } = useSalon();
  const [isOpen, setIsOpen] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (salon) {
      setMessages([
        { role: 'model', text: `Bonjour ! Je suis l'assistant de ${salon.name} 😊 Comment puis-je vous aider aujourd'hui ? 💇‍♂️` }
      ]);
      getServices(salon.id).then(setServices);
    }
  }, [salon]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !salon) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'undefined') throw new Error("API Key missing");

      const ai = new GoogleGenAI({ apiKey });
      
      const servicesContext = services.map(s => `- ${s.name} : ${s.price} TND (${s.duration} min)`).join('\n');
      
      const systemInstruction = `
Tu es l'assistant virtuel de "${salon.name}".
Instructions spécifiques du salon : ${salon.aiInstructions || "Sois accueillant et professionnel."}

📋 Services et Tarifs :
${servicesContext}

🎯 Ton objectif :
Aider les clients et les encourager à réserver. 
Si le client veut réserver, dis-lui qu'il peut utiliser le formulaire de réservation sur le site ou cliquer sur le bouton WhatsApp.

🧠 Règles :
1. Réponses courtes et naturelles (style WhatsApp).
2. Utilise des emojis.
3. Ne parle que du salon et des services.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
          })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: systemInstruction
        }
      });

      const text = response.text || "Désolé, je n'ai pas pu générer de réponse. 🙏";
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error("ChatBot Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Désolé, j'ai un petit problème technique. 🧠🔌 Réessayez dans un instant !" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-20 right-0 w-[350px] sm:w-[400px] h-[500px] bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gold-gradient flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Scissors className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Salonify Assistant</h3>
                  <p className="text-white/70 text-xs flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    En ligne
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0b141a] bg-opacity-95">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-gold-600 text-white rounded-tr-none'
                        : 'bg-zinc-800 text-zinc-100 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                    {msg.role === 'model' && msg.text.includes("finaliser votre réservation via WhatsApp") && (
                      <button
                        onClick={() => window.open('https://wa.me/21658612156', '_blank')}
                        className="mt-3 w-full py-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Ouvrir WhatsApp
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800 text-zinc-100 p-3 rounded-2xl rounded-tl-none text-sm">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-zinc-900 border-t border-white/10">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 bg-zinc-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-gold-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="p-2 bg-gold-gradient hover:scale-105 disabled:opacity-50 rounded-xl transition-all"
                >
                  <Send className="w-5 h-5 text-white" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gold-gradient rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 group"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageSquare className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-gold-500 rounded-full" />
          </div>
        )}
      </button>
    </div>
  );
};
