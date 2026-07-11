import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Trophy, Sparkles, Lock, Award, Heart, Star, Calendar } from "lucide-react";
import { UserProgress, Sticker } from "./types";
import { LESSONS, STICKERS } from "./data/curriculum";

import TeacherJenny, { TeacherState } from "./components/TeacherJenny";
import LessonView from "./components/LessonView";
import GameView from "./components/GameView";
import LeaderboardView from "./components/LeaderboardView";
import StickerBook from "./components/StickerBook";
import ParentsDashboard from "./components/ParentsDashboard";
import ParentGate from "./components/ParentGate";

import { audioSynth } from "./utils/audio";
import { speechService } from "./utils/speech";

const LOCAL_STORAGE_KEY = "joy_english_kids_progress_v2";

const defaultProgress: UserProgress = {
  stars: 0,
  completedLessons: [],
  unlockedStickers: [],
  dailyTime: {},
  accuracy: {},
  streak: 0,
  lastActive: "",
};

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(defaultProgress);
  const [currentView, setCurrentView] = useState<"home" | "lessons" | "games" | "stickers" | "leaderboard">("home");
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // Parent sections state
  const [showParentGate, setShowParentGate] = useState(false);
  const [showParentsDashboard, setShowParentsDashboard] = useState(false);

  // Home Teacher greetings state
  const [teacherState, setTeacherState] = useState<TeacherState>("idle");
  const [teacherBubble, setTeacherBubble] = useState("Hi sweetie! Welcome to JoyEnglish! Let's learn English together! 🥰");
  const [teacherTranslation, setTeacherTranslation] = useState("Chào con yêu! Chào mừng con đến với JoyEnglish! Cùng học nha! 🥰");

  // Load progress from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserProgress;
        
        // Ensure dailyTime exists
        if (!parsed.dailyTime) parsed.dailyTime = {};
        if (!parsed.completedLessons) parsed.completedLessons = [];
        if (!parsed.unlockedStickers) parsed.unlockedStickers = [];
        if (!parsed.accuracy) parsed.accuracy = {};

        // Calculate and update daily streak logic
        const todayStr = new Date().toISOString().split("T")[0];
        let newStreak = parsed.streak || 0;
        
        if (parsed.lastActive && parsed.lastActive !== todayStr) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          
          if (parsed.lastActive === yesterdayStr) {
            newStreak += 1;
          } else {
            newStreak = 1; // broken streak
          }
        } else if (!parsed.lastActive) {
          newStreak = 1;
        }

        const updated = {
          ...parsed,
          streak: newStreak,
          lastActive: todayStr,
        };
        setProgress(updated);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to parse progress data", e);
      }
    } else {
      // First time user: init daily streak
      const todayStr = new Date().toISOString().split("T")[0];
      const initial: UserProgress = {
        ...defaultProgress,
        streak: 1,
        lastActive: todayStr,
      };
      setProgress(initial);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
    }

    // Greet out loud on first start!
    setTimeout(() => {
      setTeacherState("talking");
      speechService.speak("Welcome to JoyEnglish, my little friend! Let's play and learn English today!", undefined, () => {
        setTimeout(() => {
          setTeacherState("talking");
          speechService.speakVietnamese("Chào mừng con yêu đến với JoyEnglish! Cô trò mình cùng vui chơi và học tiếng Anh nhé!", undefined, () => {
            setTeacherState("idle");
          });
        }, 400);
      });
    }, 1500);
  }, []);

  // Time tracker effect: Logs active study time in minutes spent per day
  const secondsSpentToday = useRef(0);
  useEffect(() => {
    const interval = setInterval(() => {
      secondsSpentToday.current += 10; // check every 10 seconds
      
      if (secondsSpentToday.current >= 60) {
        // Increment 1 minute
        secondsSpentToday.current = 0;
        
        setProgress((prev) => {
          const todayStr = new Date().toISOString().split("T")[0];
          const updatedDaily = { ...prev.dailyTime };
          updatedDaily[todayStr] = (updatedDaily[todayStr] || 0) + 1;

          const updated = {
            ...prev,
            dailyTime: updatedDaily,
          };
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Set teacher comments on home clicks
  const handleTeacherInteract = () => {
    const randomTips = [
      { eng: "Let's learn new words about Fruits! It's so yummy!", vie: "Chúng mình cùng học từ vựng về Trái cây ngọt lịm nha!", state: "talking" as TeacherState },
      { eng: "Have you checked your Sticker Book today? So beautiful!", vie: "Con đã xem Sổ Tay Nhãn Dán chưa? Đẹp lắm đó nha!", state: "cheering" as TeacherState },
      { eng: "Let's play the Bubble Pop game and catch some letters!", vie: "Cùng chơi bắn bóng chữ cái để săn điểm thưởng nhé con!", state: "pointing" as TeacherState },
      { eng: "You are doing an amazing job! I am so proud of you!", vie: "Con đang học rất ngoan và giỏi! Cô tự hào về con lắm!", state: "cheering" as TeacherState },
    ];
    const pick = randomTips[Math.floor(Math.random() * randomTips.length)];
    
    setTeacherState(pick.state);
    setTeacherBubble(pick.eng);
    setTeacherTranslation(pick.vie);
    audioSynth.playClick();
    speechService.speak(pick.eng, undefined, () => {
      setTimeout(() => {
        setTeacherState("talking");
        speechService.speakVietnamese(pick.vie, undefined, () => {
          setTeacherState("idle");
        });
      }, 400);
    });
  };

  // Navigations back to main menu
  const handleBackToHome = () => {
    setCurrentView("home");
    setSelectedLessonId(null);
    setTeacherState("idle");
    setTeacherBubble("Hi sweetie! Welcome to JoyEnglish! Let's learn English together! 🥰");
    setTeacherTranslation("Chào con yêu! Chào mừng con đến với JoyEnglish! Cùng học nha! 🥰");
    audioSynth.playClick();
  };

  // Student completed a game, earned rewards (stars, new sticker)
  const handleGameRewardEarned = (starsEarned: number, unlockedSticker: Sticker, scorePct: number) => {
    setProgress((prev) => {
      // Collect sticker if not already owned
      const isOwned = prev.unlockedStickers.includes(unlockedSticker.id);
      const updatedStickers = isOwned
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, unlockedSticker.id];

      // Lesson completed
      let updatedLessons = [...prev.completedLessons];
      if (selectedLessonId && !updatedLessons.includes(selectedLessonId)) {
        updatedLessons.push(selectedLessonId);
      }

      // Accuracy logging for parents
      const updatedAccuracy = { ...prev.accuracy };
      if (selectedLessonId) {
        updatedAccuracy[selectedLessonId] = Math.max(updatedAccuracy[selectedLessonId] || 0, Math.round(scorePct));
      }

      const updated = {
        ...prev,
        stars: prev.stars + starsEarned,
        unlockedStickers: updatedStickers,
        completedLessons: updatedLessons,
        accuracy: updatedAccuracy,
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Gate check success handler to access Dashboard
  const handleParentGateSuccess = () => {
    setShowParentGate(false);
    setShowParentsDashboard(true);
  };

  // Reset core metrics
  const handleResetProgress = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    const initial: UserProgress = {
      ...defaultProgress,
      streak: 1,
      lastActive: todayStr,
    };
    setProgress(initial);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
    setShowParentsDashboard(false);
    audioSynth.playWrong();
  };

  // Inject beautiful historical demo dataset so parents can view charts right away!
  const handleSeedDemoData = () => {
    const today = new Date();
    const demoDaily: { [key: string]: number } = {};
    
    // Seed study minutes for previous 5 days
    for (let i = 0; i < 7; i++) {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - i);
      const dateKey = pastDate.toISOString().split("T")[0];
      // random minutes between 8 and 25
      demoDaily[dateKey] = Math.floor(Math.random() * 18) + 8;
    }

    setProgress((prev) => {
      const seeded = {
        ...prev,
        stars: 45,
        completedLessons: ["alphabet", "animals"],
        unlockedStickers: ["st_kitten", "st_puppy", "st_owl", "st_dolphin"],
        dailyTime: demoDaily,
        accuracy: { alphabet: 100, animals: 80 },
        streak: 5,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    });
    audioSynth.playCorrect();
  };

  return (
    <div id="joy-english-app-root" className="min-h-screen bg-gradient-to-b from-sky-100 via-pink-100 to-amber-100 flex flex-col font-sans relative pb-10">
      
      {/* Decorative top banners background curves */}
      <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-sky-200/40 to-transparent -z-10" />

      {/* Primary Header Navbar */}
      <header id="app-header" className="w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between z-20">
        
        {/* Playful App Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={handleBackToHome}>
          <div className="w-11 h-11 bg-pink-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg ring-4 ring-pink-200">
            Joy
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-slate-800 tracking-wide uppercase leading-none">English</h1>
            <span className="text-[10px] font-black text-pink-500 uppercase tracking-wider mt-0.5">Dành cho bé 3-5 tuổi</span>
          </div>
        </div>

        {/* Current user metrics counters */}
        <div className="flex items-center gap-3">
          {/* Practice Streak Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 bg-pink-500 text-white px-3 py-1.5 rounded-full shadow-md border border-pink-300">
            <Heart className="w-4 h-4 fill-white animate-pulse" />
            <span className="text-xs font-black">{progress.streak} Ngày</span>
          </div>

          {/* Stars Counter Indicator */}
          <div className="flex items-center gap-1.5 bg-yellow-400 text-slate-900 px-4 py-1.5 rounded-full shadow-md border-2 border-white">
            <Star className="w-4 h-4 fill-slate-900 stroke-slate-900 animate-spin" style={{ animationDuration: '4s' }} />
            <span className="text-sm font-black">{progress.stars} sao</span>
          </div>

          {/* Secure Parent Area Entrance */}
          <button
            id="btn-parent-gate-trigger"
            onClick={() => {
              audioSynth.playClick();
              setShowParentGate(true);
            }}
            className="flex items-center gap-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 border-2 border-slate-200 px-4 py-1.5 rounded-full shadow-md text-xs font-black transition duration-200 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-indigo-500" />
            Bố Mẹ 👨‍👩‍👧
          </button>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 flex flex-col items-center justify-center relative z-10">
        <AnimatePresence mode="wait">
          
          {currentView === "home" && (
            /* CHILDREN CORE NAVIGATION INTERFACES */
            <motion.div
              key="home-dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-3xl flex flex-col items-center"
            >
              {/* Teacher Jenny greeting segment */}
              <div
                id="interactive-teacher-wrapper"
                className="mb-8 flex justify-center bg-white/70 backdrop-blur-md border-4 border-white rounded-[3rem] p-2 shadow-lg cursor-pointer hover:shadow-xl transition duration-300 w-full"
                onClick={handleTeacherInteract}
              >
                <TeacherJenny
                  state={teacherState}
                  bubbleText={teacherBubble}
                  bubbleTranslation={teacherTranslation}
                />
              </div>

              {/* Grid of Large Kids-focused Interaction Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full mb-8">
                
                {/* 1. LESSON MODULE BUTTON */}
                <motion.button
                  id="btn-nav-lessons"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    audioSynth.playClick();
                    setCurrentView("lessons");
                  }}
                  className="bg-gradient-to-br from-amber-400 to-orange-400 border-4 border-white p-6 rounded-[2.5rem] text-white text-left shadow-xl hover:shadow-2xl transition group relative overflow-hidden cursor-pointer h-48 flex flex-col justify-between"
                >
                  <div className="absolute right-[-10px] bottom-[-10px] text-8xl opacity-15 select-none transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    📖
                  </div>
                  <div>
                    <span className="bg-white/20 text-xs font-black px-3 py-1 rounded-full uppercase border border-white/20">Học từ vựng</span>
                    <h3 className="text-2xl font-black mt-3 tracking-wide drop-shadow-sm leading-tight">Học Cùng Cô Jenny</h3>
                    <p className="text-xs opacity-90 font-bold mt-1 max-w-[85%]">Được cô chỉ từng chữ cái, dạy phát âm chuẩn thế giới.</p>
                  </div>
                  <span className="text-xs font-black self-start bg-white text-orange-600 px-4 py-1.5 rounded-full shadow-md group-hover:bg-orange-50 transition">Bắt đầu học! 🚀</span>
                </motion.button>

                {/* 2. GAME WORKSPACE BUTTON */}
                <motion.button
                  id="btn-nav-games"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    audioSynth.playClick();
                    // Set active theme dynamically
                    setSelectedLessonId("alphabet");
                    setCurrentView("games");
                  }}
                  className="bg-gradient-to-br from-emerald-400 to-teal-500 border-4 border-white p-6 rounded-[2.5rem] text-white text-left shadow-xl hover:shadow-2xl transition group relative overflow-hidden cursor-pointer h-48 flex flex-col justify-between"
                >
                  <div className="absolute right-[-10px] bottom-[-10px] text-8xl opacity-15 select-none transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    🎈
                  </div>
                  <div>
                    <span className="bg-white/20 text-xs font-black px-3 py-1 rounded-full uppercase border border-white/20">Vừa học vừa chơi</span>
                    <h3 className="text-2xl font-black mt-3 tracking-wide drop-shadow-sm leading-tight">Luyện Tập & Trò Chơi</h3>
                    <p className="text-xs opacity-90 font-bold mt-1 max-w-[85%]">Bắn bóng chữ cái, ghép chữ, tìm đồ vật để kiếm quà.</p>
                  </div>
                  <span className="text-xs font-black self-start bg-white text-teal-600 px-4 py-1.5 rounded-full shadow-md group-hover:bg-teal-50 transition">Chơi ngay thôi! 🎮</span>
                </motion.button>

                {/* 3. STICKER BOOK BUTTON */}
                <motion.button
                  id="btn-nav-stickers"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    audioSynth.playClick();
                    setCurrentView("stickers");
                  }}
                  className="bg-gradient-to-br from-pink-400 to-rose-400 border-4 border-white p-6 rounded-[2.5rem] text-white text-left shadow-xl hover:shadow-2xl transition group relative overflow-hidden cursor-pointer h-48 flex flex-col justify-between"
                >
                  <div className="absolute right-[-10px] bottom-[-10px] text-8xl opacity-15 select-none transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    🦄
                  </div>
                  <div>
                    <span className="bg-white/20 text-xs font-black px-3 py-1 rounded-full uppercase border border-white/20">Kho lưu trữ quà</span>
                    <h3 className="text-2xl font-black mt-3 tracking-wide drop-shadow-sm leading-tight">Sổ Tay Nhãn Dán</h3>
                    <p className="text-xs opacity-90 font-bold mt-1 max-w-[85%]">Nơi sưu tầm những Sticker con vật siêu ngộ nghĩnh của bé.</p>
                  </div>
                  <span className="text-xs font-black self-start bg-white text-pink-600 px-4 py-1.5 rounded-full shadow-md group-hover:bg-pink-50 transition">Mở sổ xem quà! 🦄</span>
                </motion.button>

                {/* 4. LEADERBOARD BUTTON */}
                <motion.button
                  id="btn-nav-leaderboard"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    audioSynth.playClick();
                    setCurrentView("leaderboard");
                  }}
                  className="bg-gradient-to-br from-sky-400 to-indigo-400 border-4 border-white p-6 rounded-[2.5rem] text-white text-left shadow-xl hover:shadow-2xl transition group relative overflow-hidden cursor-pointer h-48 flex flex-col justify-between"
                >
                  <div className="absolute right-[-10px] bottom-[-10px] text-8xl opacity-15 select-none transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    🏆
                  </div>
                  <div>
                    <span className="bg-white/20 text-xs font-black px-3 py-1 rounded-full uppercase border border-white/20">Bảng thi đua vàng</span>
                    <h3 className="text-2xl font-black mt-3 tracking-wide drop-shadow-sm leading-tight">Bảng Vàng Thi Đua</h3>
                    <p className="text-xs opacity-90 font-bold mt-1 max-w-[85%]">So tài nhận sao chăm chỉ cùng các bạn muông thú nhỏ.</p>
                  </div>
                  <span className="text-xs font-black self-start bg-white text-sky-600 px-4 py-1.5 rounded-full shadow-md group-hover:bg-sky-50 transition">Xem thứ hạng! 🏆</span>
                </motion.button>

              </div>
            </motion.div>
          )}

          {currentView === "lessons" && (
            /* STUDENT LESSON CARD VIEW */
            <motion.div
              key="lessons-view-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <LessonView
                completedLessons={progress.completedLessons}
                onBackToMenu={handleBackToHome}
                onStartGame={(lessonId) => {
                  setSelectedLessonId(lessonId);
                  setCurrentView("games");
                }}
              />
            </motion.div>
          )}

          {currentView === "games" && selectedLessonId && (
            /* STUDENT EXERCISE MATCH/SPELLING GAME WORKSPACE */
            <motion.div
              key="games-view-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <GameView
                lessonId={selectedLessonId}
                onBackToMenu={handleBackToHome}
                onRewardEarned={handleGameRewardEarned}
              />
            </motion.div>
          )}

          {currentView === "stickers" && (
            /* STUDENT REWARDS GALLERY STICKER BOOK */
            <motion.div
              key="stickers-view-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <StickerBook
                progress={progress}
                onBackToMenu={handleBackToHome}
              />
            </motion.div>
          )}

          {currentView === "leaderboard" && (
            /* KIDS LEADERBOARD COMPETITIONS VIEW */
            <motion.div
              key="leaderboard-view-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <LeaderboardView
                progress={progress}
                onBackToMenu={handleBackToHome}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* OVERLAY: SIMPLE PARENT SAFETY GATE MATH FIREWALL */}
      <AnimatePresence>
        {showParentGate && (
          <ParentGate
            onSuccess={handleParentGateSuccess}
            onCancel={() => {
              audioSynth.playClick();
              setShowParentGate(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* OVERLAY: DETAILED PARENT PROGRESS REPORTS & ANALYTICS DASHBOARD */}
      <AnimatePresence>
        {showParentsDashboard && (
          <ParentsDashboard
            progress={progress}
            onClose={() => {
              audioSynth.playClick();
              setShowParentsDashboard(false);
            }}
            onResetProgress={handleResetProgress}
            onSeedDemoData={handleSeedDemoData}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
