import React from 'react';
import {
  TrendingUp, Bell, CheckCircle, AlertTriangle
} from 'lucide-react';
import { TOPICS, COLOR_PALETTE } from '../constants';

export const TopicCardsRow = ({ twitterTopicCounts, newsTopicCounts, calculateZScore, threshold, twitterHistory, newsHistory }: any) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {TOPICS.map(topic => {
                const xCount = twitterTopicCounts[topic.id] || 0;
                const newsCount = newsTopicCounts[topic.id] || 0;
                const totalCount = xCount + newsCount;
                const zScore = calculateZScore(topic.id);
                const th = twitterHistory[topic.id] || [];
                const nh = newsHistory[topic.id] || [];
                
                const prevTotal = th.length > 1 
                  ? th[th.length - 2].count + (nh[nh.length - 2]?.count || 0) 
                  : totalCount;

                let trendIcon = <span className="text-gray-400">=</span>;
                if (totalCount > prevTotal) trendIcon = <TrendingUp className="text-red-400 w-3 h-3" />;
                else if (totalCount < prevTotal) trendIcon = <TrendingUp className="text-green-400 w-3 h-3 transform rotate-180" />;

                let zBadgeClass = 'bg-green-900/50 text-green-400';
                if (zScore >= threshold) zBadgeClass = 'bg-red-900/50 text-red-400';
                else if (zScore >= threshold * 0.8) zBadgeClass = 'bg-amber-900/50 text-amber-400';

                let cardClass = 'topic-card bg-bg-card rounded-xl border border-border-subtle p-4';
                if (zScore >= threshold) cardClass += ' alarm-active';
                else if (zScore >= threshold * 0.8) cardClass += ' warn-active';

                const Icon = topic.icon;

                return (
                    <div key={topic.id} className={cardClass}>
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 text-${topic.color}-400`} style={{color: (COLOR_PALETTE as any)[topic.id]}} />
                                <span className="font-medium text-sm">{topic.name}</span>
                            </div>
                            {trendIcon}
                        </div>
                        <div className="text-2xl font-bold font-mono text-white mb-1">{totalCount}</div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2 font-mono">
                            X: {xCount} <span>/</span> RSS: {newsCount}
                        </div>
                        <span className={`font-mono text-[10px] ${zBadgeClass} px-2 py-0.5 rounded`}>z={zScore.toFixed(2)}</span>
                    </div>
                );
            })}
        </div>
    );
};

export const ActiveAlarmsPanel = ({ alarms, acknowledgeAlarm }: any) => {
    const activeAlarms = alarms.filter((a: any) => !a.acknowledged);

    return (
        <div className="bg-bg-card rounded-xl border border-border-subtle p-4 flex flex-col h-full">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                <Bell className="text-amber-400 w-5 h-5" />
                Aktif Alarmlar
                <span className="ml-2 px-2 py-0.5 bg-accent-danger text-white text-xs rounded-full">
                    {activeAlarms.length}
                </span>
            </h2>
            <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px] data-feed">
                {activeAlarms.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                        <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                        <p>Aktif alarm yok</p>
                    </div>
                ) : (
                    activeAlarms.slice(0, 10).map((alarm: any) => {
                        const isCritical = alarm.severity === 'critical';
                        const cardClass = isCritical ? 'critical' : 'warning';
                        
                        return (
                            <div key={alarm.id} className={`alarm-card ${cardClass} p-3 rounded bg-bg-secondary flex flex-row items-start justify-between`}>
                                <div>
                                    <div className="flex items-center gap-2 font-medium text-sm">
                                        <AlertTriangle className={isCritical ? 'text-red-400 w-4 h-4' : 'text-amber-400 w-4 h-4'} />
                                        {alarm.topicName}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1 font-mono">
                                        Z-Skoru: <span className="font-bold">{alarm.zScore.toFixed(2)}</span> | {alarm.count} veri
                                    </div>
                                    <div className="text-xs text-gray-600 mt-1">{new Date(alarm.timestamp).toLocaleTimeString('tr-TR')}</div>
                                </div>
                                <button 
                                    onClick={() => acknowledgeAlarm(alarm.id)} 
                                    className="text-[10px] px-2 py-1 rounded bg-green-900/50 text-green-400 hover:bg-green-800/50 transition-colors no-print"
                                >
                                    Onayla
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
