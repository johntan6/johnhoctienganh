import { motion } from "motion/react";
import { Trophy, Award, Sparkles, ArrowLeft } from "lucide-react";
import { UserProgress, LeaderboardPeer } from "../types";
import { audioSynth } from "../utils/audio";

interface LeaderboardViewProps {
  progress: UserProgress;
  onBackToMenu: () => void;
}

export default function LeaderboardView({ progress, onBackToMenu }: LeaderboardViewProps) {
  // Hardcoded lovely animal peer competitors for child motivation
  const basePeers: LeaderboardPeer[] = [
    { id: "peer_fox", name: "Cáo Thông Minh 🦊", avatar: "🦊", stars: 38 },
    { id: "peer_bunny", name: "Thỏ Ngọc Con 🐰", avatar: "🐰", stars: 24 },
    { id: "peer_bear", name: "Gấu Teddy 🐻", avatar: "🐻", stars: 16 },
    { id: "peer_lion", name: "Sư Tử Nhỏ 🦁", avatar: "🦁", stars: 10 },
    { id: "peer_panda", name: "Gấu Trúc Ú 🐼", avatar: "🐼", stars: 4 },
  ];

  // Append user with their stars
  const userPeer: LeaderboardPeer = {
    id: "user",
    name: "Con Yêu (Bé Học Giỏi) ⭐",
    avatar: "👶",
    stars: progress.stars,
    isUser: true,
  };

  // Combine and sort by stars count
  const sortedPeers = [...basePeers, userPeer].sort((a, b) => b.stars - a.stars);

  return (
    <div id="leaderboard-view" className="w-full max-w-xl mx-auto px-4 py-6">
      {/* Back button header */}
      <div className="flex items-center justify-between mb-6">
        <button
          id="btn-back-from-leaderboard"
          onClick={() => {
            audioSynth.playClick();
            onBackToMenu();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-2xl shadow-md hover:bg-slate-50 transition"
        >
          <ArrowLeft className="w-5 h-5 text-amber-500" />
          Trang chủ
        </button>

        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-600 px-3 py-1 rounded-full text-xs font-black">
          <Sparkles className="w-3.5 h-3.5 fill-amber-400" /> Bảng thi đua mầm non
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white border-4 border-amber-200 rounded-[3rem] p-6 shadow-xl relative overflow-hidden">
        {/* Decorative background visual */}
        <div className="absolute top-[-40px] right-[-40px] w-32 h-32 bg-amber-50 rounded-full -z-0 pointer-events-none" />

        <div className="text-center mb-6 relative z-10">
          <span className="text-5xl block mb-2 select-none">🏆</span>
          <h2 className="text-2xl font-black text-slate-800 tracking-wide">
            BẢNG VÀNG THI ĐUA 🌟
          </h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed px-4">
            Bé hãy tích cực học bài và giải các bài tập vui nhộn để giành thêm nhiều sao vàng, giúp bạn nhỏ của chúng ta leo lên hạng Nhất nhé!
          </p>
        </div>

        {/* Leaderboard Rows list with staggered animation elements */}
        <div className="space-y-3 relative z-10">
          {sortedPeers.map((peer, idx) => {
            const isTop1 = idx === 0;
            const isTop2 = idx === 1;
            const isTop3 = idx === 2;

            return (
              <motion.div
                key={peer.id}
                id={`leaderboard-row-${peer.id}`}
                layout
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`p-4 border-2 rounded-2xl flex items-center justify-between transition duration-200 ${
                  peer.isUser
                    ? "border-pink-300 bg-pink-50/60 shadow-md ring-2 ring-pink-200"
                    : isTop1
                    ? "border-yellow-200 bg-yellow-50/30"
                    : "border-slate-100 bg-slate-50/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Position Badge Badge */}
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm text-slate-700">
                    {isTop1 ? (
                      <span className="text-2xl">🥇</span>
                    ) : isTop2 ? (
                      <span className="text-2xl">🥈</span>
                    ) : isTop3 ? (
                      <span className="text-2xl">🥉</span>
                    ) : (
                      idx + 1
                    )}
                  </div>

                  {/* Character Avatar Emoji */}
                  <div className="w-10 h-10 rounded-full border border-slate-100 bg-white shadow-sm flex items-center justify-center text-2xl select-none">
                    {peer.avatar}
                  </div>

                  {/* Competitor Name */}
                  <div className="flex flex-col">
                    <span className={`text-sm font-black ${peer.isUser ? "text-pink-600" : "text-slate-700"}`}>
                      {peer.name}
                    </span>
                    {peer.isUser && (
                      <span className="text-[10px] text-pink-400 font-extrabold uppercase tracking-wider">Bé yêu của mẹ</span>
                    )}
                  </div>
                </div>

                {/* Score count with golden stars */}
                <div className="flex items-center gap-1.5 bg-white border border-slate-100 px-3 py-1 rounded-full shadow-sm">
                  <span className="text-sm font-black text-slate-800">{peer.stars}</span>
                  <Award className="w-4 h-4 text-yellow-500 fill-yellow-400" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
