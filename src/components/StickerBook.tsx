import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Sparkles, Volume2 } from "lucide-react";
import { UserProgress, Sticker } from "../types";
import { STICKERS } from "../data/curriculum";
import { audioSynth } from "../utils/audio";
import { speechService } from "../utils/speech";

interface StickerBookProps {
  progress: UserProgress;
  onBackToMenu: () => void;
}

export default function StickerBook({ progress, onBackToMenu }: StickerBookProps) {
  const [selectedSticker, setSelectedSticker] = useState<Sticker | null>(null);

  const handleStickerClick = (sticker: Sticker) => {
    const isUnlocked = progress.unlockedStickers.includes(sticker.id);
    if (!isUnlocked) {
      audioSynth.playWrong();
      return;
    }

    // Unlocked! Play sounds and show modal
    audioSynth.playPop();
    setSelectedSticker(sticker);
    
    // Speak the sticker English name for vocabulary learning, then Vietnamese
    setTimeout(() => {
      speechService.speak(sticker.name, undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese(sticker.vietnameseName);
        }, 400);
      });
    }, 200);
  };

  return (
    <div id="sticker-book-view" className="w-full max-w-xl mx-auto px-4 py-6">
      {/* Header back */}
      <div className="flex items-center justify-between mb-6">
        <button
          id="btn-back-from-stickers"
          onClick={() => {
            audioSynth.playClick();
            onBackToMenu();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-2xl shadow-md hover:bg-slate-50 transition"
        >
          <ArrowLeft className="w-5 h-5 text-pink-500" />
          Trang chủ
        </button>

        <div className="px-4 py-1.5 bg-pink-100 border border-pink-200 rounded-full text-xs font-black text-pink-600">
          ✨ Sổ tay Sticker: {progress.unlockedStickers.length}/{STICKERS.length}
        </div>
      </div>

      {/* Main Sticker Board Grid */}
      <div className="bg-white border-4 border-pink-200 rounded-[3rem] p-6 shadow-xl relative">
        <div className="text-center mb-6">
          <span className="text-5xl block mb-2 select-none">🦄</span>
          <h2 className="text-2xl font-black text-slate-800 tracking-wide">
            SỔ DÁN ĐỘC ĐÁO CỦA BÉ 🦄
          </h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed px-4 mt-1">
            Con hãy tích cực chơi các trò chơi nhỏ để sưu tầm đầy đủ bộ sưu tập 12 nhãn dán siêu ngộ nghĩnh này nhé! Ấn vào hình để nghe đọc từ nha!
          </p>
        </div>

        {/* Sticker grid display */}
        <div className="grid grid-cols-3 gap-4">
          {STICKERS.map((sticker) => {
            const isUnlocked = progress.unlockedStickers.includes(sticker.id);
            return (
              <motion.button
                key={sticker.id}
                id={`sticker-slot-${sticker.id}`}
                onClick={() => handleStickerClick(sticker)}
                whileHover={isUnlocked ? { scale: 1.05, rotate: 3 } : {}}
                whileTap={isUnlocked ? { scale: 0.95 } : {}}
                className={`aspect-square p-3 border-3 rounded-3xl flex flex-col items-center justify-center relative transition overflow-hidden cursor-pointer ${
                  isUnlocked
                    ? "border-pink-200 bg-pink-50/25 shadow-md"
                    : "border-dashed border-slate-200 bg-slate-50/50 grayscale opacity-45 cursor-not-allowed"
                }`}
              >
                {/* Shiny star marker for rare ones */}
                {isUnlocked && sticker.rarity !== "Thường" && (
                  <div className="absolute top-1 right-1 text-xs select-none">
                    ⭐
                  </div>
                )}

                <span className="text-5xl select-none mb-1.5 block">
                  {isUnlocked ? sticker.emoji : "❓"}
                </span>

                <span className={`text-[10px] font-black tracking-wide leading-tight text-center ${isUnlocked ? "text-slate-700" : "text-slate-400"}`}>
                  {isUnlocked ? sticker.name : "Khóa"}
                </span>
                
                {isUnlocked && (
                  <span className="text-[8px] text-pink-500 font-extrabold truncate w-full text-center mt-0.5">
                    {sticker.vietnameseName}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Modal Detail overlay when click sticker */}
      <AnimatePresence>
        {selectedSticker && (
          <motion.div
            key="sticker-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSticker(null)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-pink-300 rounded-[3rem] p-8 max-w-sm w-full text-center shadow-2xl relative"
            >
              <div className="absolute top-2 right-2">
                <button
                  id="btn-close-sticker-modal"
                  onClick={() => setSelectedSticker(null)}
                  className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition"
                >
                  ❌
                </button>
              </div>

              <div className="flex flex-col items-center">
                {/* Large Sticker Box */}
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className={`w-40 h-40 rounded-full border-4 border-white ${selectedSticker.color} shadow-lg flex items-center justify-center text-8xl relative mb-6 cursor-pointer`}
                  onClick={() => {
                    audioSynth.playPop();
                    speechService.speak(selectedSticker.name, undefined, () => {
                      setTimeout(() => {
                        speechService.speakVietnamese(selectedSticker.vietnameseName);
                      }, 400);
                    });
                  }}
                >
                  {selectedSticker.emoji}
                  <div className="absolute -top-1 -left-1 text-2xl">✨</div>
                  <div className="absolute -bottom-1 -right-1 text-2xl">⭐</div>
                </motion.div>

                <h3 className="text-3xl font-black text-slate-800 tracking-wide">
                  {selectedSticker.name}
                </h3>
                <h4 className="text-xl font-bold text-pink-500 mt-1">
                  {selectedSticker.vietnameseName}
                </h4>

                <div className="mt-2.5 px-4 py-1 bg-yellow-100 border border-yellow-200 text-yellow-700 text-xs font-black rounded-full shadow-inner inline-block">
                  Phân loại: {selectedSticker.rarity}
                </div>

                <p className="mt-4 text-xs text-slate-400 font-bold leading-relaxed px-4">
                  Ấn vào hình tròn để nghe lại cách phát âm từ vựng này nha bé yêu! 🗣️
                </p>

                <button
                  id="btn-pronounce-sticker"
                  onClick={() => {
                    audioSynth.playClick();
                    speechService.speak(selectedSticker.name, undefined, () => {
                      setTimeout(() => {
                        speechService.speakVietnamese(selectedSticker.vietnameseName);
                      }, 400);
                    });
                  }}
                  className="mt-6 flex items-center justify-center gap-2 px-6 py-2.5 bg-pink-100 hover:bg-pink-200 text-pink-600 border border-pink-200 font-black rounded-2xl shadow-sm transition w-full"
                >
                  <Volume2 className="w-5 h-5 animate-pulse" /> Phát âm từ vựng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
