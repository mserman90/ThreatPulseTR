import React, { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { useThreatPulse } from './store';
import { Header, ApiStatus } from './components/Header';
import { TopicCardsRow, ActiveAlarmsPanel } from './components/Cards';
import { TrendChart, SubCharts } from './components/Charts';
import { DataFeeds } from './components/Feeds';
import { Alarm } from './types';
import { CONFIG } from './constants';

export default function App() {
  const store = useThreatPulse();

  useEffect(() => {
    store.fetchAllData();
    const interval = setInterval(store.fetchAllData, CONFIG.refreshInterval);
    return () => clearInterval(interval);
  }, [store.fetchAllData]);

  return (
    <div className="min-h-screen bg-dots pb-10">
      <Header {...store} />
      
      <main className="p-6 space-y-6 max-w-screen-2xl mx-auto">
        <ApiStatus 
          backendConnected={store.backendConnected} 
          lastUpdate={store.lastUpdate} 
          stats={store.stats} 
          isLoading={store.isLoading} 
        />
        
        <TopicCardsRow 
          twitterTopicCounts={store.twitterTopicCounts}
          newsTopicCounts={store.newsTopicCounts}
          calculateZScore={store.calculateZScore}
          threshold={store.threshold}
          twitterHistory={store.twitterHistory}
          newsHistory={store.newsHistory}
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TrendChart 
              selectedTopic={store.selectedTopic}
              setSelectedTopic={store.setSelectedTopic}
              twitterHistory={store.twitterHistory}
              newsHistory={store.newsHistory}
            />
          </div>
          <div className="h-full">
            <ActiveAlarmsPanel 
              alarms={store.alarms}
              acknowledgeAlarm={store.acknowledgeAlarm}
            />
          </div>
        </div>
        
        <SubCharts 
          twitterTopicCounts={store.twitterTopicCounts}
          newsTopicCounts={store.newsTopicCounts}
          calculateZScore={store.calculateZScore}
          twitterHistory={store.twitterHistory}
        />
        
        <DataFeeds 
          twitterData={store.twitterData}
          newsData={store.newsData}
        />
        
        <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
                <History className="text-gray-400 w-5 h-5" />
                Alarm Geçmişi
            </h2>
            <div className="overflow-x-auto max-h-64 overflow-y-auto w-full">
                <table className="w-full text-sm text-center md:text-left">
                    <thead>
                        <tr className="text-gray-500 text-left border-b border-border-subtle sticky top-0 bg-bg-card">
                            <th className="pb-2 font-medium">Zaman</th>
                            <th className="pb-2 font-medium">Konu</th>
                            <th className="pb-2 font-medium">Platform</th>
                            <th className="pb-2 font-medium">İçerik</th>
                            <th className="pb-2 font-medium">Kaynak</th>
                            <th className="pb-2 font-medium no-print">İşlem</th>
                        </tr>
                    </thead>
                    <tbody className="font-mono text-xs">
                        {store.alarmHistory.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-4 text-center text-gray-500">Kayıt bulunamadı.</td>
                            </tr>
                        ) : (
                            store.alarmHistory.slice(0, 20).map((alarm: Alarm, idx: number) => {
                                let content = '-';
                                if (alarm.tweets && alarm.tweets.length > 0 && alarm.tweets[0].text) {
                                    content = alarm.tweets[0].text.substring(0, 60) + '...';
                                } else if (alarm.news && alarm.news.length > 0 && alarm.news[0].title) {
                                    content = alarm.news[0].title.substring(0, 60) + '...';
                                }

                                let source = '-';
                                if (alarm.tweets && alarm.tweets.length > 0 && alarm.tweets[0].username) {
                                    source = '@' + alarm.tweets[0].username;
                                } else if (alarm.news && alarm.news.length > 0 && alarm.news[0].source) {
                                    source = alarm.news[0].source;
                                }

                                const isOpSource = (alarm.tweets && alarm.tweets.length > 0);

                                return (
                                    <tr key={`${alarm.id}-${idx}`} className="border-b border-border-subtle hover:bg-bg-secondary/50 transition-colors">
                                        <td className="py-2 text-gray-500">{new Date(alarm.timestamp).toLocaleTimeString('tr-TR')}</td>
                                        <td className="py-2">{alarm.topicName}</td>
                                        <td className="py-2">
                                            <span className="px-2 py-0.5 rounded text-[10px] bg-gray-800 uppercase">
                                                {isOpSource ? 'X/OSINT' : 'RSS'}
                                            </span>
                                        </td>
                                        <td className="py-2 truncate max-w-[200px] text-gray-300 font-sans">{content}</td>
                                        <td className="py-2 text-gray-400">{source}</td>
                                        <td className="py-2 no-print">
                                            {alarm.acknowledged ? (
                                                <span className="text-green-500 text-[10px] uppercase font-bold">Onaylandı</span>
                                            ) : (
                                                <button 
                                                    onClick={() => store.acknowledgeAlarm(alarm.id)} 
                                                    className="text-[10px] text-cyan-400 hover:text-cyan-300 uppercase font-bold"
                                                >
                                                    Onayla
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
                <div className="text-2xl font-bold text-amber-400 font-mono">{store.stats.xCount}</div>
                <div className="text-xs text-gray-500 mt-1">Tweet</div>
            </div>
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
                <div className="text-2xl font-bold text-cyan-400 font-mono">{store.stats.newsCount}</div>
                <div className="text-xs text-gray-500 mt-1">Haber</div>
            </div>
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
                <div className="text-2xl font-bold text-amber-400 font-mono">{store.stats.anomalies}</div>
                <div className="text-xs text-gray-500 mt-1">Anomali</div>
            </div>
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
                <div className="text-2xl font-bold text-red-400 font-mono">{store.stats.critical}</div>
                <div className="text-xs text-gray-500 mt-1">Kritik</div>
            </div>
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
                <div className="text-2xl font-bold text-green-400 font-mono">{store.stats.totalEngagement.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Etkileşim</div>
            </div>
        </div>
      </main>
      
      <footer className="text-center py-4 text-xs text-gray-600 border-t border-border-subtle w-full max-w-screen-2xl mx-auto px-6">
          ThreatPulse TR v7.3 — OSINT Dorking ve RSS Altyapısı | Kurgusal veri (mock data) devre dışı bırakılmıştır.
      </footer>
    </div>
  );
}
