export interface Word {
  id: string;
  word: string;
  vietnamese: string;
  image: string; // CDN/unlocked illustration or emoji
  phonetic: string;
}

export interface Lesson {
  id: string;
  title: string;
  vietnameseTitle: string;
  description: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind class color for theme
  words: Word[];
}

export interface UserProgress {
  stars: number;
  completedLessons: string[]; // lesson ids
  unlockedStickers: string[]; // sticker ids
  dailyTime: { [dateKey: string]: number }; // minutes spent per day
  accuracy: { [lessonId: string]: number }; // percentage of correct answers in games
  streak: number;
  lastActive: string; // date string YYYY-MM-DD
}

export interface Sticker {
  id: string;
  name: string;
  vietnameseName: string;
  emoji: string;
  color: string;
  rarity: "Thường" | "Hiếm" | "Siêu Cấp";
}

export interface LeaderboardPeer {
  id: string;
  name: string;
  avatar: string; // Emoji
  stars: number;
  isUser?: boolean;
}

export type AppView = "lessons" | "games" | "stickers" | "leaderboard" | "parents";

export type GameType = "match" | "bubble" | "spell";
