import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Sparkles, Send, User, Bot, Loader2 } from 'lucide-react';
import { Button } from '../components/common/Button';
import api from '../services/api';

export const AIConcierge: React.FC = () => {
    const [messages, setMessages] = useState<any[]>([
        { role: 'bot', text: 'Hello! I am your AI Concierge. How can I help you assist our guests today?', suggestions: ['What are the resort highlights?', 'Check dinner options'] }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (text: string) => {
        if (!text.trim()) return;

        const newMessages = [...messages, { role: 'user', text }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        try {
            const response = await api.post('/ai/concierge', { query: text });
            setMessages([...newMessages, { role: 'bot', text: response.data.text, suggestions: response.data.suggestions }]);
        } catch (err) {
            setMessages([...newMessages, { role: 'bot', text: "I'm sorry, I'm having trouble connecting to my reasoning engine right now." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10 flex flex-col h-screen">
                <header className="flex justify-between items-center mb-10 shrink-0">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A] flex items-center gap-2">
                            <Sparkles className="text-[#C5A059]" />
                            AI Concierge
                        </h1>
                        <p className="text-gray-500 mt-1">AI-powered guest recommendations & operations advisor</p>
                    </div>
                </header>

                <section className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden mb-4">
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-[#1B2B3A] text-white' : 'bg-[#C5A059]/10 text-[#C5A059]'
                                    }`}>
                                    {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                                </div>
                                <div className={`max-w-[70%] space-y-3`}>
                                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${m.role === 'user'
                                            ? 'bg-[#1B2B3A] text-white rounded-tr-none'
                                            : 'bg-gray-50 text-gray-800 rounded-tl-none'
                                        }`}>
                                        {m.text}
                                    </div>
                                    {m.suggestions && (
                                        <div className="flex flex-wrap gap-2">
                                            {m.suggestions.map((s: string) => (
                                                <button
                                                    key={s}
                                                    onClick={() => handleSend(s)}
                                                    className="px-3 py-1.5 bg-white border border-[#C5A059]/30 text-[#C5A059] rounded-lg text-xs font-medium hover:bg-[#C5A059] hover:text-white transition-all shadow-sm"
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center shrink-0">
                                    <Bot size={20} />
                                </div>
                                <div className="bg-gray-50 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                                    <Loader2 className="animate-spin text-[#C5A059]" size={16} />
                                    <span className="text-xs font-medium text-gray-400 italic">Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={scrollRef} />
                    </div>

                    <form
                        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                        className="p-6 border-t border-gray-100 bg-gray-50/50 flex gap-4"
                    >
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask the concierge something..."
                            className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059]/20 outline-none transition-all shadow-sm"
                        />
                        <Button disabled={!input.trim() || isLoading} className="h-[48px] w-[100px]">
                            <Send size={18} />
                            Send
                        </Button>
                    </form>
                </section>

                <div className="grid grid-cols-3 gap-4 shrink-0">
                    <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center"><User size={16} /></div>
                        <p className="text-xs font-medium text-blue-800">Context: Dave Admin (Room 204)</p>
                    </div>
                    <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center"><Sparkles size={16} /></div>
                        <p className="text-xs font-medium text-emerald-800">Model: Tenet-AI High Reasoning</p>
                    </div>
                    <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center"><LayoutDashboard size={16} /></div>
                        <p className="text-xs font-medium text-amber-800">Knowledge: Kuriftu-Local-v1</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

const LayoutDashboard = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
);
