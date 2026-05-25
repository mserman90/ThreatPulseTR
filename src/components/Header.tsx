import React from 'react';
import {
  FileDown, RefreshCw, Volume2, VolumeX, Server, Clock, Flame, Gauge,
  History, Newspaper, AlertTriangle, Shield, CheckCircle
} from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, BarElement
} from 'chart.js';
import { Alarm, News, Topic, Tweet } from '../types';
import { COLOR_PALETTE, CONFIG, TOPICS } from '../constants';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

export const Header = ({ 
    backendConnected, lastUpdate, stats, threshold, setThreshold, 
    soundEnabled, setSoundEnabled, fetchAllData, exportCSV 
}: any) => {
    return (
        <header className="relative bg-bg-secondary border-b border-border-subtle overflow-hidden">
            <div className="scan-line"></div>
            <div className="relative z-10 px-6 py-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="radar flex items-center justify-center">
                            <Shield className="text-cyan-400 absolute w-4 h-4" />
                        </div>
                        <div>
                            <h1 className="font-display text-2xl font-bold tracking-tight">
                                <span className="text-cyan-400">Threat</span><span className="text-white">Pulse</span>
                                <span className="text-amber-400 text-sm ml-2 font-medium">TR</span>
                            </h1>
                            <p className="text-xs text-gray-500 font-mono">Erken Uyarı Sistemi v7.3 — Keyless OSINT Modu</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-green-500 status-online' : 'bg-red-500'}`}></span>
                            <span className="text-sm text-gray-400">CANLI VERİ</span>
                            <span className={`source-badge ${backendConnected ? 'api' : 'error'}`}>
                                <span>{backendConnected ? 'Bağlı (OSINT)' : 'Bağlantı Yok'}</span>
                            </span>
                        </div>
                        <div className="font-mono text-lg text-cyan-400 font-medium">
                            {new Date().toLocaleTimeString('tr-TR')}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="font-mono text-white text-xs px-2 py-1 bg-gray-800 rounded">X: {stats.xCount}</span>
                            <span className="text-gray-600">/</span>
                            <span className="font-mono text-cyan-400 text-xs px-2 py-1 bg-gray-800 rounded">RSS: {stats.newsCount}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 no-print">
                        <div className="flex items-center gap-2">
                            <label className="text-xs text-gray-400">EŞİK:</label>
                            <input 
                                type="range" 
                                min="1" max="4" step="0.1" 
                                value={threshold} 
                                onChange={e => setThreshold(parseFloat(e.target.value))}
                                className="w-24 cursor-pointer" 
                            />
                            <span className="font-mono text-amber-400 text-sm w-8">{threshold.toFixed(1)}σ</span>
                        </div>
                        <button onClick={fetchAllData} className="px-3 py-2 rounded-lg bg-bg-card border border-border-subtle hover:border-cyan-500 transition-colors text-sm flex items-center gap-2">
                            <RefreshCw className="text-cyan-400 w-4 h-4" /><span>Yenile</span>
                        </button>
                        <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-2 rounded-lg bg-bg-card border border-border-subtle hover:border-cyan-500 transition-colors">
                            {soundEnabled ? <Volume2 className="text-cyan-400 w-4 h-4" /> : <VolumeX className="text-gray-500 w-4 h-4" />}
                        </button>
                        <button onClick={exportCSV} className="px-3 py-2 rounded-lg bg-bg-card border border-border-subtle hover:border-amber-500 transition-colors text-sm flex items-center gap-2">
                            <FileDown className="text-amber-400 w-4 h-4" /><span>CSV</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export const ApiStatus = ({ backendConnected, lastUpdate, stats, isLoading }: any) => {
    return (
        <div className="bg-bg-card rounded-xl border border-border-subtle p-4 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2">
                    <Server className="text-cyan-400 w-4 h-4" />
                    <span className="font-medium">API Sağlayıcı:</span>
                    <span className={backendConnected ? "text-green-400 font-mono text-sm" : "text-red-400 font-mono text-sm"}>
                        {backendConnected ? "Bağlı (AllOrigins Proxy)" : "Bağlanıyor..."}
                    </span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                    <span>Veri modu:</span>
                    <span className="font-mono text-cyan-400">Keyless OSINT (Native XML)</span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                    <span>Son güncelleme:</span>
                    <span className="font-mono">{lastUpdate ? lastUpdate.toLocaleTimeString('tr-TR') : '—'}</span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">Toplam Çekilen:</span>
                    <span className="font-mono text-green-400">{stats.xCount + stats.newsCount}</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <span className={`text-sm ${isLoading ? 'text-cyan-400' : 'text-green-400'}`}>
                    <Clock className="w-4 h-4 inline mr-1" />
                    {isLoading ? 'Veriler çekiliyor...' : 'Tüm veriler güncel'}
                </span>
            </div>
        </div>
    );
};
