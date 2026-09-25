import React, { useState } from 'react';
import { Bot, X, Send, Sparkles, ShieldAlert, Trees, Cpu, CornerDownLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export const FloatingCopilot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'ai' | 'user'; text: string }>>([
    {
      role: 'ai',
      text: 'Hello! I am ForestGuard AI Copilot. Ask me about real-time fire risks, carbon emission equations, or active camera telemetry.',
    },
  ]);

  const quickPrompts = [
    '🔥 What is today\'s fire risk status?',
    '🌲 How is CO₂ footprint calculated?',
    '🛰️ List active drone patrol coordinates',
  ];

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim()) return;

    setMessages(prev => [...prev, { role: 'user', text }]);
    if (!textToSend) setInputMsg('');

    setTimeout(() => {
      let reply = 'AI model analyzing telemetry... All systems operating within normal parameters.';
      const lower = text.toLowerCase();
      if (lower.includes('risk') || lower.includes('status')) {
        reply = '🔥 Fire Risk Level: EXTREME in Bandipur National Park (Sector 4). Ambient humidity is 18%, wind speed 24.5 km/h. Drone Alpha-04 actively monitoring.';
      } else if (lower.includes('co2') || lower.includes('carbon') || lower.includes('calculated')) {
        reply = '🌲 CO₂ emissions are computed as: CO₂ = Area (ha) × Biomass (tons/ha) × Combustion Factor (0.45) × Carbon Fraction (0.50) × (44/12 ratio).';
      } else if (lower.includes('drone') || lower.includes('camera') || lower.includes('patrol')) {
        reply = '🛰️ Drone Alpha-04 (11.6664° N, 76.6291° E) & Drone Beta-02 (9.4679° N, 77.1429° E) are currently streaming thermal feeds.';
      }

      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    }, 700);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-r from-forest-600 to-emerald-500 text-white shadow-glow-emerald hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 font-semibold group"
      >
        <Bot className="w-6 h-6 animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs whitespace-nowrap">
          ForestGuard Copilot
        </span>
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping absolute top-1 right-1" />
      </button>

      {/* Copilot Drawer Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[520px] transition-all animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-forest-900 to-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                  ForestGuard Copilot
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300">
                    GPT-4o Vision
                  </span>
                </h4>
                <p className="text-[11px] text-slate-300">AI Disaster Response Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="p-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800/80 flex gap-1.5 overflow-x-auto text-[11px]">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp)}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-500 shrink-0 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex gap-2.5',
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {m.role === 'ai' && (
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={cn(
                    'max-w-[80%] p-3 rounded-2xl leading-relaxed',
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-forest-600 to-emerald-600 text-white rounded-br-none shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input Footer */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask Copilot..."
              value={inputMsg}
              onChange={e => setInputMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="flex-1 px-3.5 py-2 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <Button
              size="sm"
              onClick={() => handleSend()}
              className="rounded-full w-9 h-9 !p-0"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
};
