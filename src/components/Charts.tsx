import React, { useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { Flame, Gauge, TrendingUp } from 'lucide-react';
import { TOPICS, COLOR_PALETTE } from '../constants';
import { HistoryPoint } from '../types';

export const TrendChart = ({ selectedTopic, setSelectedTopic, twitterHistory, newsHistory }: any) => {
    
    const chartData = useMemo(() => {
        let topicsToShow = TOPICS;
        if (selectedTopic !== 'all') {
            topicsToShow = TOPICS.filter(t => t.id === selectedTopic);
        }
        
        let firstTopicId = (topicsToShow.length > 0 && topicsToShow[0].id) ? topicsToShow[0].id : TOPICS[0].id;
        let firstHistory = twitterHistory[firstTopicId] || [];
        
        const labels = firstHistory.map((_: any, i: number) => { 
            const d = new Date(); 
            // Mocking the minutes calculation from original code based on config points
            const minutesToSubtract = (firstHistory.length - i) * (60 / 24); 
            d.setMinutes(d.getMinutes() - minutesToSubtract); 
            return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); 
        });

        const datasets: any[] = [];
        topicsToShow.forEach(topic => {
            const th = twitterHistory[topic.id] || [];
            const nh = newsHistory[topic.id] || [];
            
            datasets.push({ 
                label: `${topic.name} (Tweet)`, 
                data: th.map((h: HistoryPoint) => h.count), 
                borderColor: (COLOR_PALETTE as any)[topic.id], 
                backgroundColor: 'transparent', 
                borderWidth: 1.5, 
                pointRadius: 0, 
                tension: 0.3 
            });
            datasets.push({ 
                label: `${topic.name} (Haber)`, 
                data: nh.map((h: HistoryPoint) => h.count), 
                borderColor: (COLOR_PALETTE as any)[topic.id], 
                backgroundColor: (COLOR_PALETTE as any)[topic.id] + '20', 
                borderWidth: 1, 
                pointRadius: 0, 
                borderDash: [3, 3], 
                tension: 0.3, 
                fill: false 
            });
        });

        return { labels, datasets };
    }, [selectedTopic, twitterHistory, newsHistory]);

    return (
        <div className="bg-bg-card rounded-xl border border-border-subtle p-4 w-full h-full min-h-[350px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="text-cyan-400 w-5 h-5" />
                    Trend Grafiği
                </h2>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Konu:</span>
                    <select 
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                        className="bg-bg-secondary border border-border-subtle rounded px-2 py-1 text-sm focus:outline-none focus:border-cyan-500"
                    >
                        <option value="all">Tümü</option>
                        {TOPICS.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="flex-1 relative w-full h-full min-h-[250px]">
                <Line 
                    data={chartData} 
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false }, 
                        plugins: { 
                            legend: { display: false }, 
                            tooltip: { backgroundColor: 'rgba(19, 26, 43, 0.9)', titleColor: '#e2e8f0', bodyColor: '#94a3b8', borderColor: '#1e293b', borderWidth: 1 } 
                        }, 
                        scales: { 
                            x: { grid: { color: 'rgba(30, 41, 59, 0.5)' }, ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 9 } } }, 
                            y: { grid: { color: 'rgba(30, 41, 59, 0.5)' }, ticks: { color: '#64748b' } } 
                        } 
                    }} 
                />
            </div>
            <div className="flex items-center justify-center gap-6 mt-3 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span> Tweet (OSINT)</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-cyan-400 inline-block"></span> Haber</span>
            </div>
        </div>
    );
};

export const SubCharts = ({ twitterTopicCounts, newsTopicCounts, calculateZScore, twitterHistory }: any) => {
    
    const anomalyChartData = useMemo(() => {
        return {
            labels: TOPICS.map(t => t.name), 
            datasets: [
                { label: 'Tweet (OSINT)', data: TOPICS.map(t => twitterTopicCounts[t.id] || 0), backgroundColor: 'rgba(245, 158, 11, 0.6)', borderColor: '#f59e0b', borderWidth: 1 }, 
                { label: 'Haber', data: TOPICS.map(t => newsTopicCounts[t.id] || 0), backgroundColor: 'rgba(6, 182, 212, 0.6)', borderColor: '#06b6d4', borderWidth: 1 }
            ] 
        };
    }, [twitterTopicCounts, newsTopicCounts]);

    const totalAllTopics = TOPICS.reduce((sum, t) => sum + (twitterTopicCounts[t.id] || 0) + (newsTopicCounts[t.id] || 0), 0);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4 flex flex-col h-full min-h-[300px]">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                    <Flame className="text-orange-400 w-5 h-5"/>
                    Konu Bazlı Dağılım
                </h2>
                <div className="flex-1 relative w-full h-full min-h-[220px]">
                    <Bar 
                        data={anomalyChartData} 
                        options={{
                            indexAxis: 'y', 
                            responsive: true, 
                            maintainAspectRatio: false, 
                            plugins: { legend: { display: true, position: 'top', labels: { color: '#94a3b8' } } }, 
                            scales: { 
                                x: { grid: { color: 'rgba(30, 41, 59, 0.5)' }, ticks: { color: '#64748b' } }, 
                                y: { grid: { display: false }, ticks: { color: '#94a3b8' } } 
                            } 
                        }}
                    />
                </div>
            </div>
            <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                    <Gauge className="text-cyan-400 w-5 h-5"/>
                    Risk Skorları
                </h2>
                <div className="space-y-3">
                    {TOPICS.map(topic => {
                        const zScore = calculateZScore(topic.id);
                        const totalCount = (twitterTopicCounts[topic.id] || 0) + (newsTopicCounts[topic.id] || 0);
                        
                        let riskPercent = Math.min(100, Math.max(0, Math.abs(zScore) / 3 * 100));
                        
                        if ((twitterHistory[topic.id] || []).length <= 1 && totalAllTopics > 0) {
                            riskPercent = Math.min(100, (totalCount / totalAllTopics) * 150); 
                        }
                        
                        let barColor = 'bg-green-500';
                        let textColor = 'text-gray-400';
                        
                        if (riskPercent > 75) {
                            barColor = 'bg-red-500';
                            textColor = 'text-red-400';
                        } else if (riskPercent > 50) {
                            barColor = 'bg-amber-500';
                            textColor = 'text-amber-400';
                        } else if (riskPercent > 25) {
                            barColor = 'bg-yellow-500';
                        }

                        return (
                            <div key={topic.id} className="flex items-center gap-3">
                                <span className="w-20 text-sm text-gray-400 truncate">{topic.name}</span>
                                <div className="flex-1 h-3 bg-bg-secondary rounded-full overflow-hidden">
                                    <div className={`h-full ${barColor} rounded-full transition-all duration-500`} style={{width: `${riskPercent}%`}}></div>
                                </div>
                                <span className={`w-12 text-right font-mono text-sm ${textColor}`}>
                                    {riskPercent.toFixed(0)}%
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
