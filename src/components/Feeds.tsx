import React from 'react';
import { Newspaper, Database } from 'lucide-react';
import { TOPICS, COLOR_PALETTE } from '../constants';

export const DataFeeds = ({ twitterData, newsData }: any) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
                    <span className="text-white font-mono text-sm">X</span>
                    X.com Verileri (OSINT Dorking)
                </h2>
                <div className="h-64 overflow-y-auto space-y-2 data-feed">
                    {twitterData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 py-8">
                            <Database className="w-8 h-8 mb-3 opacity-50" />
                            <p className="text-sm font-medium">Veri mevcut değil</p>
                            <p className="text-xs mt-1 opacity-75">Keyless OSINT kaynağından veri alınamadı.</p>
                        </div>
                    ) : (
                        twitterData.slice(0, 40).map((tweet: any, i: number) => {
                            const time = tweet.created_at ? new Date(tweet.created_at).toLocaleTimeString('tr-TR') : '';
                            const user = tweet.username ? tweet.username : 'Bilinmeyen';
                            const matchedTopic = TOPICS.find(t => t.id === tweet.topicId);
                            
                            const topicStyle = matchedTopic 
                                ? { borderColor: (COLOR_PALETTE as any)[matchedTopic.id] } 
                                : { borderColor: '#4b5563' };

                            return (
                                <div key={i} className="p-3 bg-bg-secondary rounded border-l-2" style={topicStyle}>
                                    <div className="flex items-start gap-2">
                                        <span className="text-gray-500 mt-1 font-mono text-xs">X</span>
                                        <div className="flex-1">
                                            <p className="text-sm line-clamp-2">
                                                <a href={tweet.link} target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition-colors">
                                                    {tweet.text || tweet.content}
                                                </a>
                                            </p>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                                <span className="text-white font-medium">@{user}</span>
                                                <span>•</span>
                                                <span className="font-mono">{time}</span>
                                            </div>
                                        </div>
                                        {matchedTopic && (
                                            <span 
                                                className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold text-opacity-80`} 
                                                style={{ color: (COLOR_PALETTE as any)[matchedTopic.id], backgroundColor: (COLOR_PALETTE as any)[matchedTopic.id] + '30' }}
                                            >
                                                {matchedTopic.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
                    <Newspaper className="w-5 h-5 text-green-400" />
                    Haber RSS Akışı
                </h2>
                <div className="h-64 overflow-y-auto space-y-2 data-feed">
                    {newsData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 py-8">
                            <Newspaper className="w-8 h-8 mb-3 opacity-50" />
                            <p className="text-sm font-medium">Veri mevcut değil</p>
                            <p className="text-xs mt-1 opacity-75">Haber RSS akışlarına ulaşılamadı.</p>
                        </div>
                    ) : (
                        newsData.slice(0, 40).map((news: any, i: number) => {
                            const time = news.publishedAt ? new Date(news.publishedAt).toLocaleTimeString('tr-TR') : '';
                            const matchedTopic = TOPICS.find(t => t.id === news.topicId);
                            
                            const topicStyle = matchedTopic 
                                ? { borderColor: (COLOR_PALETTE as any)[matchedTopic.id] } 
                                : { borderColor: '#4b5563' };

                            return (
                                <div key={i} className="p-3 bg-bg-secondary rounded border-l-2" style={topicStyle}>
                                    <div className="flex items-start gap-2">
                                        <Newspaper className="text-green-400 mt-1 w-4 h-4" />
                                        <div className="flex-1">
                                            <p className="text-sm line-clamp-2">
                                                <a href={news.url} target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition-colors">
                                                    {news.title}
                                                </a>
                                            </p>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                                <span className="text-gray-400">{news.source}</span>
                                                <span>•</span>
                                                <span className="font-mono">{time}</span>
                                            </div>
                                        </div>
                                        {matchedTopic && (
                                            <span 
                                                className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold`}
                                                style={{ color: (COLOR_PALETTE as any)[matchedTopic.id], backgroundColor: (COLOR_PALETTE as any)[matchedTopic.id] + '30' }}
                                            >
                                                {matchedTopic.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};
