import { useState, useCallback, useEffect, useRef } from 'react';
import { Alarm, HistoryPoint, News, Topic, Tweet } from './types';
import { CONFIG, TOPICS } from './constants';

export function useThreatPulse() {
  const [threshold, setThreshold] = useState(2.0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [twitterData, setTwitterData] = useState<Tweet[]>([]);
  const [newsData, setNewsData] = useState<News[]>([]);
  
  const [twitterTopicCounts, setTwitterTopicCounts] = useState<Record<string, number>>({});
  const [newsTopicCounts, setNewsTopicCounts] = useState<Record<string, number>>({});
  const [twitterHistory, setTwitterHistory] = useState<Record<string, HistoryPoint[]>>({});
  const [newsHistory, setNewsHistory] = useState<Record<string, HistoryPoint[]>>({});
  
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [alarmHistory, setAlarmHistory] = useState<Alarm[]>([]);
  
  const [stats, setStats] = useState({
    xCount: 0,
    newsCount: 0,
    anomalies: 0,
    critical: 0,
    totalEngagement: 0,
  });
  
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize defaults
    const initialTTC: Record<string, number> = {};
    const initialNTC: Record<string, number> = {};
    const initialTH: Record<string, HistoryPoint[]> = {};
    const initialNH: Record<string, HistoryPoint[]> = {};
    
    TOPICS.forEach(topic => {
      initialTTC[topic.id] = 0;
      initialNTC[topic.id] = 0;
      initialTH[topic.id] = [];
      initialNH[topic.id] = [];
    });
    
    setTwitterTopicCounts(initialTTC);
    setNewsTopicCounts(initialNTC);
    setTwitterHistory(initialTH);
    setNewsHistory(initialNH);
  }, []);

  const determineTopic = (text: string, useTwitterKeywords = false) => {
    if (!text) return null;
    const lowerText = text.toLowerCase();
    for (const topic of TOPICS) {
      const keywords = useTwitterKeywords ? topic.twitterKeywords : topic.keywords;
      if (keywords.some(kw => lowerText.includes(kw.toLowerCase()))) {
        return topic.id;
      }
    }
    return null;
  };

  const fetchWithBackoff = async (url: string, options = {}, retries = 3, baseDelay = 1500) => {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url, options);
            if (response.status === 429) {
                const retryAfter = response.headers.get('Retry-After');
                const delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : baseDelay * Math.pow(2, i);
                if (i === retries - 1) return null;
                await new Promise(res => setTimeout(res, delay));
                continue;
            }
            if (!response.ok) {
                if (i === retries - 1) return null;
                throw new Error(`HTTP Error: ${response.status}`);
            }
            return response;
        } catch (error) {
            if (i === retries - 1) return null;
            const delay = baseDelay * Math.pow(2, i) + (Math.random() * 500);
            await new Promise(res => setTimeout(res, delay));
        }
    }
    return null;
  };

  const calculateZScoreForTopic = (
    topicId: string, 
    tCounts: Record<string, number>, 
    nCounts: Record<string, number>,
    tHist: Record<string, HistoryPoint[]>,
    nHist: Record<string, HistoryPoint[]>
  ) => {
      const th = tHist[topicId] || [];
      const nh = nHist[topicId] || [];
      const currentTotal = (tCounts[topicId] || 0) + (nCounts[topicId] || 0);

      if (th.length <= 1) return 0;

      const counts = th.map((h, i) => h.count + (nh[i] ? nh[i].count : 0));
      const pastCounts = counts.slice(0, -1);
      
      if (pastCounts.length === 0) return 0;

      const mean = pastCounts.reduce((a, b) => a + b, 0) / pastCounts.length;
      const variance = pastCounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / pastCounts.length;
      const std = Math.sqrt(variance) || 1;
      
      return (currentTotal - mean) / std;
  };

  const playBeep = useCallback((frequency = 880, duration = 0.15, count = 1) => {
    if (!soundEnabled) return;
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)(); 
    }
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            if (!audioContextRef.current) return;
            const ctx = audioContextRef.current;
            if (ctx.state === 'suspended') ctx.resume();
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain); 
            gain.connect(ctx.destination);
            osc.frequency.value = frequency; 
            osc.type = 'sine'; 
            gain.gain.value = 0.25;
            
            osc.start(); 
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            osc.stop(ctx.currentTime + duration);
        }, i * 200);
    }
  }, [soundEnabled]);

  const fetchAllData = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    let connected = false;

    try {
        // Fetch Tweets
        let newTweets: Tweet[] = [...twitterData];
        const queries = ['Türkiye', 'sondakika', 'gündem', 'deprem', 'ekonomi'];
        const randomQuery = queries[Math.floor(Math.random() * queries.length)];
        const dorkQuery = `site:twitter.com OR site:x.com ${randomQuery}`;
        const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(dorkQuery)}&hl=tr&gl=TR&ceid=TR:tr`;
        const apiUrl = `${CONFIG.proxyUrl}${encodeURIComponent(rssUrl)}`;
        
        const response = await fetchWithBackoff(apiUrl, {}, 2, 2000);
        if (response) {
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            const items = Array.from(xmlDoc.querySelectorAll("item"));
            
            if (items.length > 0) {
                const parsedTweets = items.map(item => {
                    let username = 'Bilinmeyen';
                    let text = item.querySelector("title")?.textContent || '';
                    const link = item.querySelector("link")?.textContent || '';
                    const pubDate = item.querySelector("pubDate")?.textContent || new Date().toISOString();
                    
                    const xMatch = text.match(/(.*?) on X: (.*)/);
                    if (xMatch) {
                        username = xMatch[1].replace(/['"]/g, '').trim();
                        text = xMatch[2].replace(/['"]/g, '').trim();
                    } else if (text.includes(' - Twitter')) {
                        text = text.split(' - Twitter')[0].trim();
                    }
                    
                    return {
                        id: link,
                        text: text,
                        username: username,
                        created_at: pubDate,
                        link: link,
                        likes: 0, 
                        retweets: 0,
                        topicId: determineTopic(text + ' ' + username, true)
                    };
                }).filter(t => t.topicId); 
                
                if (parsedTweets.length > 0) {
                    newTweets = parsedTweets;
                }
                connected = true;
            }
        }

        // Fetch News
        let allNews: News[] = [...newsData];
        let fetchedAnyNews = false;
        
        for (const feed of CONFIG.newsRssFeeds) {
            const feedApiUrl = `${CONFIG.proxyUrl}${encodeURIComponent(feed)}`;
            const newsResponse = await fetchWithBackoff(feedApiUrl, {}, 2, 1500);
            if (!newsResponse) continue; 
            
            fetchedAnyNews = true;
            const xmlText = await newsResponse.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            const sourceTitle = xmlDoc.querySelector("channel > title")?.textContent || 'Haber Kaynağı';
            const items = Array.from(xmlDoc.querySelectorAll("item"));
            
            const parsedItems = items.map(item => {
                const newsTitle = item.querySelector("title")?.textContent || '';
                const newsDesc = item.querySelector("description")?.textContent || '';
                const link = item.querySelector("link")?.textContent || '';
                const pubDate = item.querySelector("pubDate")?.textContent || new Date().toISOString();
                
                return {
                    title: newsTitle,
                    source: sourceTitle,
                    description: newsDesc.replace(/(<([^>]+)>)/gi, "").substring(0, 150),
                    url: link,
                    publishedAt: pubDate,
                    topicId: determineTopic(newsTitle + ' ' + newsDesc, false)
                };
            });
            
            allNews = [...allNews, ...parsedItems];
        }
        
        if (fetchedAnyNews && allNews.length > 0) {
            // deduplicate and sort
            const uniqueNews = Array.from(new Map(allNews.map(item => [item.url, item])).values());
            allNews = uniqueNews.filter(n => n.topicId).sort((a, b) => {
                return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
            });
            // limit size slightly if it grows unbound, but we are replacing them per run mostly
            // actually we append and sort, let's keep only top 100
            allNews = allNews.slice(0, 100);
            connected = true;
        }

        setBackendConnected(connected);
        setTwitterData(newTweets);
        setNewsData(allNews);

        // Categorize Data
        const tCounts: Record<string, number> = {};
        const nCounts: Record<string, number> = {};
        TOPICS.forEach(topic => {
            tCounts[topic.id] = 0;
            nCounts[topic.id] = 0;
        });

        newTweets.forEach(tweet => {
            if (tweet.topicId && tCounts[tweet.topicId] !== undefined) {
                tCounts[tweet.topicId]++;
            }
        });
        allNews.forEach(news => {
            if (news.topicId && nCounts[news.topicId] !== undefined) {
                nCounts[news.topicId]++;
            }
        });

        const timestamp = new Date();
        setTwitterTopicCounts(tCounts);
        setNewsTopicCounts(nCounts);

        setTwitterHistory(prev => {
            const next = { ...prev };
            TOPICS.forEach(topic => {
                const hist = next[topic.id] ? [...next[topic.id]] : [];
                hist.push({ timestamp, count: tCounts[topic.id] });
                if (hist.length > CONFIG.historyPoints) hist.shift();
                next[topic.id] = hist;
            });
            return next;
        });

        setNewsHistory(prev => {
            const next = { ...prev };
            TOPICS.forEach(topic => {
                const hist = next[topic.id] ? [...next[topic.id]] : [];
                hist.push({ timestamp, count: nCounts[topic.id] });
                if (hist.length > CONFIG.historyPoints) hist.shift();
                next[topic.id] = hist;
            });
            return next;
        });

        // Check for anomalies needs the updated history, so we calculate it here directly
        setTwitterHistory(latestTHist => {
            setNewsHistory(latestNHist => {
                // Check Anomalies
                const newAlarms: Alarm[] = [];
                let localAnomalies = stats.anomalies;
                let localCritical = stats.critical;

                TOPICS.forEach(topic => {
                    const totalCount = tCounts[topic.id] + nCounts[topic.id];
                    const zScore = calculateZScoreForTopic(topic.id, tCounts, nCounts, latestTHist, latestNHist);
                    
                    if (latestTHist[topic.id] && latestTHist[topic.id].length > 1 && zScore >= threshold && totalCount > 0) {
                        // Check if recent alarm exists within 1 min
                        const hasRecent = alarms.some(a => a.topicId === topic.id && (Date.now() - a.timestamp.getTime()) < 60000);
                        
                        if (!hasRecent) {
                            let severityLevel: 'notice' | 'warning' | 'critical' = 'notice';
                            if (zScore >= 3) severityLevel = 'critical';
                            else if (zScore >= 2) severityLevel = 'warning';

                            const alarm: Alarm = { 
                                id: Date.now().toString() + Math.floor(Math.random() * 10000).toString(), 
                                topicId: topic.id, 
                                topicName: topic.name, 
                                timestamp: new Date(), 
                                zScore: zScore, 
                                count: totalCount, 
                                severity: severityLevel, 
                                acknowledged: false, 
                                tweets: newTweets.filter(t => t.topicId === topic.id).slice(0, 3), 
                                news: allNews.filter(n => n.topicId === topic.id).slice(0, 3) 
                            };
                            
                            newAlarms.push(alarm);
                            localAnomalies++;
                            if (severityLevel === 'critical') localCritical++;

                            if (severityLevel === 'critical') {
                                playBeep(1000, 0.2, 2);
                            } else {
                                playBeep(800, 0.2, 1);
                            }
                        }
                    }
                });

                if (newAlarms.length > 0) {
                    setAlarms(prev => {
                        const merged = [...newAlarms, ...prev].slice(0, CONFIG.maxAlarms);
                        return merged;
                    });
                    setAlarmHistory(prev => {
                        const merged = [...newAlarms, ...prev].slice(0, CONFIG.maxHistory);
                        return merged;
                    });
                    setStats(prev => ({
                        ...prev,
                        anomalies: prev.anomalies + newAlarms.length,
                        critical: prev.critical + newAlarms.filter(a => a.severity === 'critical').length
                    }));
                }
                
                return latestNHist;
            });
            return latestTHist;
        });

        setStats(prev => ({
            ...prev,
            xCount: newTweets.length,
            newsCount: allNews.length,
            totalEngagement: newTweets.reduce((sum, t) => sum + (t.likes || 0) + (t.retweets || 0), 0)
        }));

        setLastUpdate(new Date());

    } catch (e) {
        console.error("Fetch error", e);
    } finally {
        setIsLoading(false);
    }
  }, [isLoading, twitterData, newsData, threshold, alarms, playBeep, stats.anomalies, stats.critical]);

  const acknowledgeAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    setAlarmHistory(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };
  
  const exportCSV = useCallback(() => {
    let csv = '\uFEFF'; 
    csv += 'Zaman,Konu,Toplam Veri,Tweet,Haber,Z-Skoru\n';
    
    alarmHistory.forEach(alarm => { 
        let tweetCount = 0;
        if (alarm.tweets) tweetCount = alarm.tweets.length;
        
        let newsCount = 0;
        if (alarm.news) newsCount = alarm.news.length;
        
        csv += `${new Date(alarm.timestamp).toISOString()},${alarm.topicName},${alarm.count},${tweetCount},${newsCount},${alarm.zScore.toFixed(3)}\n`; 
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `threatpulse-tr-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }, [alarmHistory]);

  const calculateZScore = (topicId: string) => {
     return calculateZScoreForTopic(topicId, twitterTopicCounts, newsTopicCounts, twitterHistory, newsHistory);
  };

  return {
    threshold, setThreshold,
    soundEnabled, setSoundEnabled,
    selectedTopic, setSelectedTopic,
    backendConnected,
    twitterData, newsData,
    twitterTopicCounts, newsTopicCounts,
    twitterHistory, newsHistory,
    alarms, alarmHistory,
    stats, lastUpdate, isLoading,
    fetchAllData, acknowledgeAlarm,
    calculateZScore, exportCSV
  };
}
