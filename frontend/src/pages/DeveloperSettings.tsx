import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Key, RefreshCw, Code, Terminal, Copy, Zap } from 'lucide-react';
import { Button } from '../components/common/Button';
import api from '../services/api';

export const DeveloperSettings: React.FC = () => {
    const [apiKey, setApiKey] = useState('loading...');
    const [logs, setLogs] = useState<any[]>([]);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [copied, setCopied] = useState(false);

    const load = async () => {
        const response = await api.get('/developer');
        setApiKey(response.data.apiKey);
        setLogs(response.data.logs || []);
    };

    useEffect(() => {
        load().catch(console.error);
    }, []);

    const handleRegenerate = async () => {
        setIsRegenerating(true);
        try {
            const response = await api.post('/developer/regenerate-key');
            setApiKey(response.data.apiKey);
            setLogs(response.data.logs || []);
        } finally {
            setIsRegenerating(false);
        }
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(apiKey);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="mb-10">
                    <h1 className="text-3xl font-bold text-[#1B2B3A]">Developer Ecosystem</h1>
                    <p className="text-gray-500 mt-1">Manage external agent access and API Gateway credentials</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <section className="card">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-amber-50 rounded-xl"><Key size={24} className="text-amber-600" /></div>
                            <div>
                                <h3 className="font-bold text-[#1B2B3A]">Hotel API Key</h3>
                                <p className="text-xs text-gray-400">Used for the `X-Tenet-API-Key` header</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono text-sm break-all flex justify-between items-center group">
                            <span className="text-gray-600 truncate">{apiKey}</span>
                            <button className="transition-opacity text-[#C5A059] font-bold text-xs uppercase inline-flex items-center gap-2" onClick={handleCopy}>
                                <Copy size={14} />
                                {copied ? 'Copied' : 'Copy'}
                            </button>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-center">
                            <p className="text-xs text-gray-400 max-w-[200px]">Regenerating invalidates previous partner credentials immediately.</p>
                            <Button variant="outline" size="sm" className="gap-2" onClick={handleRegenerate} isLoading={isRegenerating}>
                                <RefreshCw size={14} />
                                Regenerate
                            </Button>
                        </div>
                    </section>

                    <section className="card bg-[#1B2B3A] text-white">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-white/5 rounded-xl"><Code size={24} className="text-[#C5A059]" /></div>
                            <div>
                                <h3 className="font-bold text-white">Quick Integration</h3>
                                <p className="text-xs text-white/40">Fetch availability with the current key</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-black/20 p-4 rounded-xl border border-white/5 relative group">
                                <div className="text-[10px] text-[#C5A059] uppercase font-black mb-2 flex items-center gap-1.5"><Terminal size={10} /> shell</div>
                                <pre className="text-xs text-white/70 overflow-x-auto">{`curl -X GET 'https://api.tenet.et/v1/rooms' \\\n  -H 'X-Tenet-API-Key: ${apiKey}'`}</pre>
                            </div>
                        </div>
                    </section>

                    <section className="card lg:col-span-2">
                        <h3 className="font-bold text-[#1B2B3A] mb-6 flex items-center gap-2"><Zap className="text-[#C5A059]" size={20} />External API Log</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gray-50 text-gray-400 font-medium">
                                        <th className="pb-4">Endpoint</th>
                                        <th className="pb-4">Agent ID</th>
                                        <th className="pb-4">Status</th>
                                        <th className="pb-4 text-right">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {logs.map((log, i) => (
                                        <tr key={i} className="group hover:bg-gray-50 transition-colors">
                                            <td className="py-4 font-mono text-gray-500">{log.path}</td>
                                            <td className="py-4 font-bold text-[#1B2B3A]">{log.agent}</td>
                                            <td className="py-4"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase">{log.status}</span></td>
                                            <td className="py-4 text-right text-gray-400">{log.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};
