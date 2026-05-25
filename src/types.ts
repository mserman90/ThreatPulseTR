export interface Topic {
  id: string;
  name: string;
  icon: any; // We'll map Lucide icons here later, or pass the name
  color: 'amber' | 'red' | 'green' | 'cyan' | 'purple' | 'lime' | 'orange' | 'rose';
  keywords: string[];
  twitterKeywords: string[];
}

export interface Tweet {
  id: string;
  text: string;
  username: string;
  created_at: string;
  link: string;
  likes: number;
  retweets: number;
  topicId: string | null;
}

export interface News {
  title: string;
  source: string;
  description: string;
  url: string;
  publishedAt: string;
  topicId: string | null;
}

export interface HistoryPoint {
  timestamp: Date;
  count: number;
}

export interface Alarm {
  id: string;
  topicId: string;
  topicName: string;
  timestamp: Date;
  zScore: number;
  count: number;
  severity: 'notice' | 'warning' | 'critical';
  acknowledged: boolean;
  tweets: Tweet[];
  news: News[];
}

export interface ToastMessage {
  id: string;
  message: string;
  severity: 'danger' | 'warning' | 'info' | 'success';
}
