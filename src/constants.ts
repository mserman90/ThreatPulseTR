import { Activity, AlertTriangle, Bug, Flame, Gauge, House, Landmark, Shield, Skull, Target, TrendingUp } from 'lucide-react';
import { Topic } from './types';

export const CONFIG = {
  proxyUrl: 'https://api.allorigins.win/raw?url=',
  refreshInterval: 60000,
  historyPoints: 24,
  maxAlarms: 50,
  maxHistory: 100,
  maxFeedMessages: 40,
  newsRssFeeds: [
    'https://www.trthaber.com/sondakika.rss',
    'https://www.haberturk.com/rss'
  ]
};

export const TOPICS: Topic[] = [
  { id: 'deprem', name: 'Deprem', icon: House, color: 'amber', keywords: ['deprem', 'earthquake', 'sarsıntı', 'marmara', 'afad', 'kandilli'], twitterKeywords: ['deprem', 'earthquake', 'marmara'] },
  { id: 'teror', name: 'Terör', icon: Skull, color: 'red', keywords: ['terör', 'terrorism', 'saldırı', 'patlama', 'operasyon'], twitterKeywords: ['teror', 'attack', 'bomb', 'patlama'] },
  { id: 'ekonomi', name: 'Ekonomi', icon: TrendingUp, color: 'green', keywords: ['ekonomi', 'dolar', 'borsa', 'enflasyon', 'faiz'], twitterKeywords: ['ekonomi', 'dolar', 'borsa', 'lira'] },
  { id: 'siber', name: 'Siber', icon: Shield, color: 'cyan', keywords: ['siber', 'cyber', 'hack', 'saldırı', 'veri ihlali'], twitterKeywords: ['siber', 'hack', 'cyber', 'veri'] },
  { id: 'siyaset', name: 'Siyaset', icon: Landmark, color: 'purple', keywords: ['siyaset', 'seçim', 'parti', 'meclis', 'bakan'], twitterKeywords: ['siyaset', 'secim', 'parti'] },
  { id: 'saglik', name: 'Sağlık', icon: Bug, color: 'lime', keywords: ['sağlık', 'hastane', 'doktor', 'covid', 'salgın'], twitterKeywords: ['saglik', 'hastane', 'covid', 'salgin'] },
  { id: 'spor', name: 'Spor', icon: Activity, color: 'orange', keywords: ['spor', 'futbol', 'galatasaray', 'fenerbahçe', 'beşiktaş', 'trabzonspor'], twitterKeywords: ['spor', 'futbol', 'gs', 'fb', 'bjk', 'ts'] },
  { id: 'savas', name: 'Savaş', icon: Target, color: 'rose', keywords: ['savaş', 'war', 'çatışma', 'füze', 'askeri', 'israil', 'filistin', 'rusya', 'ukrayna'], twitterKeywords: ['savas', 'war', 'catisma', 'fuze', 'askeri', 'ordu'] },
];

export const COLOR_PALETTE = {
  deprem: '#f59e0b',
  teror: '#ef4444',
  ekonomi: '#10b981',
  siber: '#06b6d4',
  siyaset: '#a855f7',
  saglik: '#84cc16',
  spor: '#f97316',
  savas: '#f43f5e'
};
