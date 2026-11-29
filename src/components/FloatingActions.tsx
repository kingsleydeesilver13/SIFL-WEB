import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WHATSAPP_GROUP_URL } from '../lib/firebase';
import { fetchPublicCatalog } from '../lib/siflService';
import type { KnowledgeBaseItem } from '../types/sifl';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const FloatingActions: React.FC = () => {
  const { cart, setIsCartOpen } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [kbItems, setKbItems] = useState<KnowledgeBaseItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hello! I am the SIFL Admission Assistant. Ask me about UNILAG, LASU, YABATECH, or OOU cut-off marks, JAMB requirements, hostels, or mock access codes.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchPublicCatalog().then((res) => setKbItems(res.knowledgeBase));
  }, []);

  useEffect(() => {
    if (chatOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatOpen]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-6),
          knowledgeBase: kbItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to connect to admission assistant.');
      }
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to assistant.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `${msg} You can also reach Babajide Kingsley Emkay directly — Calls: 07012385438 · WhatsApp: 08169194039.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="print:hidden">
      {/* Bottom-left AI Admission Chatbot */}
      <div className="fixed bottom-4 left-4 z-40">
        {!chatOpen ? (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#16181F] px-3.5 text-xs font-semibold text-white shadow-xl hover:border-[#F59E0B]/60 transition-colors cursor-pointer"
          >
            <Bot className="h-4 w-4 text-[#F59E0B]" />
            <span>Admission AI</span>
          </button>
        ) : (
          <div className="flex h-[26rem] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-xl border border-white/15 bg-[#14161D] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#F59E0B]" />
                <span className="font-display text-sm font-semibold">SIFL Admission Advisor</span>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close AI assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg p-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-8 bg-[#F59E0B] text-[#0E0F13] font-medium'
                      : 'mr-6 border border-white/10 bg-[#1B1E28] text-zinc-200'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {loading && (
                <div className="mr-6 rounded-lg border border-white/10 bg-[#1B1E28] p-2.5 text-zinc-400">
                  Checking admission benchmarks...
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-white/10 px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto">
              {['UNILAG cut-off?', 'LASU points?', 'OOU & YABATECH?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-md border border-white/10 bg-[#0E0F13] px-2 py-1 text-[11px] text-zinc-300 hover:border-[#F59E0B]/50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 p-3 pt-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask UNILAG, LASU, OOU, or SIFL..."
                className="flex-1 rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B] text-[#0E0F13] disabled:opacity-50 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom-right Floating Cart (when items > 0) + WhatsApp Community Group CTA */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
        {cartCount > 0 && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#16181F] px-3.5 text-xs font-semibold text-white shadow-xl hover:border-[#F59E0B]/60 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F59E0B]" />
            <span className="font-mono-tabular">Cart ({cartCount})</span>
          </button>
        )}

        <a
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#16A34A] px-3.5 text-xs font-semibold text-white shadow-xl hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp Community</span>
          <span className="sm:hidden">WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
