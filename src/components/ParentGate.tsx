import React, { useState, useEffect } from "react";
import { X, Lock, KeyRound } from "lucide-react";
import { audioSynth } from "../utils/audio";

interface ParentGateProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ParentGate({ onSuccess, onCancel }: ParentGateProps) {
  const [numA, setNumA] = useState(0);
  const [numB, setNumB] = useState(0);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(false);

  // Generate a random math question on mount
  useEffect(() => {
    generateQuestion();
  }, []);

  const generateQuestion = () => {
    const a = Math.floor(Math.random() * 9) + 4; // 4 to 12
    const b = Math.floor(Math.random() * 8) + 3; // 3 to 10
    setNumA(a);
    setNumB(b);
    setAnswer("");
    setError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const correctResult = numA + numB;
    if (parseInt(answer.trim(), 10) === correctResult) {
      audioSynth.playCorrect();
      onSuccess();
    } else {
      audioSynth.playWrong();
      setError(true);
      setAnswer("");
      // Highlight error then regenerate
      setTimeout(() => {
        generateQuestion();
      }, 1000);
    }
  };

  return (
    <div id="parent-gate-overlay" className="fixed inset-0 bg-slate-900/65 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div id="parent-gate-box" className="bg-white border-4 border-pink-200 rounded-[2.5rem] shadow-2xl p-6 max-w-sm w-full relative">
        <button
          id="btn-close-gate"
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Padlock header illustration */}
          <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-500 mb-4 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>

          <h3 className="text-2xl font-black text-slate-800 tracking-wide mb-1">
            GÓC PHỤ HUYNH 👩‍👦
          </h3>
          <p className="text-slate-400 text-xs font-bold leading-relaxed mb-6 px-2">
            Đây là khu vực bảo mật cho bố mẹ. Để tiếp tục, bố mẹ hãy giải bài toán đơn giản này để mở khóa nhé:
          </p>

          <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-4">
            <div className="text-3xl font-black text-slate-700 bg-slate-50 border border-slate-100 px-6 py-3 rounded-2xl shadow-inner tracking-widest select-none">
              {numA} + {numB} = ?
            </div>

            <input
              id="input-gate-answer"
              type="number"
              placeholder="Nhập kết quả..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className={`w-full text-center px-4 py-3 bg-slate-50 border-2 rounded-2xl text-lg font-bold outline-none transition focus:bg-white ${
                error
                  ? "border-rose-400 text-rose-500 placeholder-rose-300 animate-shake"
                  : "border-slate-200 text-slate-700 focus:border-pink-300"
              }`}
              autoFocus
            />

            <button
              id="btn-submit-gate"
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-extrabold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition duration-200 flex items-center justify-center gap-2"
            >
              <KeyRound className="w-5 h-5" />
              Mở khóa góc phụ huynh
            </button>
          </form>

          {error && (
            <p className="mt-2 text-xs text-rose-500 font-extrabold animate-pulse">
              Chưa chính xác rồi ạ! Bố mẹ hãy thử lại nhé!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
