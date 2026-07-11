import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Volume2, Sparkles, ChevronRight, ChevronLeft, Award } from "lucide-react";
import { Lesson, Word } from "../types";
import { LESSONS } from "../data/curriculum";
import TeacherJenny, { TeacherState } from "./TeacherJenny";
import { speechService } from "../utils/speech";
import { audioSynth } from "../utils/audio";

interface LessonViewProps {
  onBackToMenu: () => void;
  onStartGame: (lessonId: string) => void;
  completedLessons: string[];
}

export default function LessonView({ onBackToMenu, onStartGame, completedLessons }: LessonViewProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  
  // Teacher state
  const [teacherState, setTeacherState] = useState<TeacherState>("idle");
  const [teacherBubble, setTeacherBubble] = useState("Hi sweetie! Click on any theme to start learning!");
  const [teacherTranslation, setTeacherTranslation] = useState("Chào con yêu! Hãy nhấn vào một chủ đề để học nhé!");

  // Spelling state
  const [spellingIndex, setSpellingIndex] = useState<number>(-1);

  // Drawing Canvas (Magic Writing Pad) State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState("#FFFFFF"); // White chalk default
  const chalks = [
    { color: "#FFFFFF", name: "Trắng" },
    { color: "#FBBF24", name: "Vàng" },
    { color: "#F43F5E", name: "Hồng" },
    { color: "#38BDF8", name: "Xanh" }
  ];

  // Return to lesson selection
  const handleBackToThemes = () => {
    setSelectedLesson(null);
    setCurrentWordIndex(0);
    setSpellingIndex(-1);
    setTeacherState("idle");
    setTeacherBubble("Hi sweetie! Click on any theme to start learning!");
    setTeacherTranslation("Chào con yêu! Hãy nhấn vào một chủ đề để học nhé!");
    audioSynth.playClick();
  };

  // Select a theme
  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentWordIndex(0);
    setSpellingIndex(-1);
    
    // Set teacher message
    const welcomeEng = `Welcome to ${lesson.title}! Let's learn together!`;
    const welcomeVie = `Chào mừng con đến với ${lesson.vietnameseTitle}! Chúng mình cùng học nào!`;
    setTeacherBubble(welcomeEng);
    setTeacherTranslation(welcomeVie);
    setTeacherState("talking");
    audioSynth.playClick();

    // Automatically pronounce the first word in the lesson after a short delay
    setTimeout(() => {
      pronounceWord(lesson.words[0]);
    }, 1200);
  };

  // Clear Canvas & Draw traceable outline
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Clear everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw traceable letters if lesson word is active
    if (selectedLesson) {
      const currentWord = selectedLesson.words[currentWordIndex];
      if (currentWord) {
        ctx.font = "bold 44px Quicksand, sans-serif";
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)"; // Faded tracing outline
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(currentWord.word.toUpperCase(), canvas.width / 2, canvas.height / 2 - 10);
        
        ctx.font = "bold 13px Quicksand, sans-serif";
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillText("Đồ theo nét chữ mẫu ở trên nhé ✍️", canvas.width / 2, canvas.height - 25);
      }
    }
  };

  // Redraw guide whenever current word index or lesson changes
  useEffect(() => {
    if (selectedLesson) {
      const timer = setTimeout(() => {
        clearCanvas();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentWordIndex, selectedLesson]);

  // Drawing mouse/touch interaction handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    const { x, y } = getCoordinates(e, canvas);
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Prevent screen scrolling when drawing on touches
    if (e.cancelable) {
      e.preventDefault();
    }

    const { x, y } = getCoordinates(e, canvas);
    ctx.lineTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    }
  };

  // Pronounce word with letter-by-letter spelling, then translation, then writing prompt
  const pronounceWord = (word: Word) => {
    setTeacherState("pointing");
    setTeacherBubble(`Spell with me: ${word.word.toUpperCase()}`);
    setTeacherTranslation(`Đánh vần cùng cô: ${word.word}`);
    audioSynth.playClick();

    speechService.spellAndSpeak(
      word.word,
      (letter, index) => {
        // Callback on each letter spoken
        setSpellingIndex(index);
        setTeacherState("pointing");
        audioSynth.playPop();
      },
      () => {
        // Callback when spelling finishes, starting full English word pronunciation
        setSpellingIndex(-1);
        setTeacherState("talking");
        setTeacherBubble(`Pronounce: ${word.word}!`);
        setTeacherTranslation(`Phát âm: ${word.word}!`);
      },
      () => {
        // English speaking completed successfully
        setTeacherState("cheering");
        setTeacherBubble(`Excellent! "${word.word}"`);
        setTeacherTranslation(`Bé giỏi lắm! "${word.word}"`);
        audioSynth.playCorrect();
        
        // 1. Speak the Vietnamese translation after a short delay
        setTimeout(() => {
          setTeacherState("talking");
          setTeacherBubble(`"${word.word}" means "${word.vietnamese}"`);
          setTeacherTranslation(`Có nghĩa là: "${word.vietnamese}"`);
          
          speechService.speakVietnamese(word.vietnamese, undefined, () => {
            // 2. Speak the writing encouragement prompt
            setTimeout(() => {
              const instructText = "Các em hãy viết giống như trên theo cô nhé";
              setTeacherState("pointing");
              setTeacherBubble(`Now write like me: "${word.word.toUpperCase()}"!`);
              setTeacherTranslation(`${instructText}! ✍️`);
              
              speechService.speakVietnamese(instructText, undefined, () => {
                // 3. Return to idle after finishing everything
                setTimeout(() => {
                  setTeacherState("idle");
                }, 1500);
              });
            }, 800);
          });
        }, 1200);
      }
    );
  };

  const handleNextWord = () => {
    if (!selectedLesson) return;
    const nextIdx = (currentWordIndex + 1) % selectedLesson.words.length;
    setCurrentWordIndex(nextIdx);
    setSpellingIndex(-1);
    audioSynth.playClick();
    pronounceWord(selectedLesson.words[nextIdx]);
  };

  const handlePrevWord = () => {
    if (!selectedLesson) return;
    const prevIdx = (currentWordIndex - 1 + selectedLesson.words.length) % selectedLesson.words.length;
    setCurrentWordIndex(prevIdx);
    setSpellingIndex(-1);
    audioSynth.playClick();
    pronounceWord(selectedLesson.words[prevIdx]);
  };

  return (
    <div id="lesson-view" className="w-full max-w-4xl mx-auto px-4 py-6">
      {/* Back button header */}
      <div className="flex items-center justify-between mb-6">
        <button
          id="btn-back-menu"
          onClick={selectedLesson ? handleBackToThemes : onBackToMenu}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-2xl shadow-md hover:bg-slate-50 hover:scale-105 transition duration-200"
        >
          <ArrowLeft className="w-5 h-5 text-pink-500" />
          {selectedLesson ? "Đổi chủ đề" : "Trang chủ"}
        </button>

        <div className="flex items-center gap-2 bg-yellow-100 border border-yellow-300 px-4 py-1.5 rounded-full shadow-inner">
          <Award className="w-5 h-5 text-yellow-500 fill-yellow-400" />
          <span className="text-sm font-extrabold text-slate-700">
            Chủ đề đã học: {completedLessons.length}/{LESSONS.length}
          </span>
        </div>
      </div>

      {/* Teacher Row at top */}
      <div className="mb-8 flex justify-center bg-pink-50/50 backdrop-blur border-2 border-pink-100 rounded-3xl p-2 shadow-sm">
        <TeacherJenny
          state={teacherState}
          bubbleText={teacherBubble}
          bubbleTranslation={teacherTranslation}
        />
      </div>

      {/* Animated view toggle */}
      <AnimatePresence mode="wait">
        {!selectedLesson ? (
          /* Lesson Selection View */
          <motion.div
            key="themes-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {LESSONS.map((lesson) => {
              const isFinished = completedLessons.includes(lesson.id);
              return (
                <motion.button
                  key={lesson.id}
                  id={`lesson-card-${lesson.id}`}
                  onClick={() => handleSelectLesson(lesson)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative flex flex-col justify-between text-left p-6 bg-gradient-to-r ${lesson.color} rounded-3xl text-white shadow-xl overflow-hidden group cursor-pointer border-4 border-white`}
                >
                  {/* Decorative background sparkles */}
                  <div className="absolute right-[-10px] bottom-[-10px] text-8xl opacity-15 select-none transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300">
                    {lesson.id === "alphabet" && "📝"}
                    {lesson.id === "animals" && "🐾"}
                    {lesson.id === "fruits" && "🍎"}
                    {lesson.id === "colors" && "🎨"}
                  </div>

                  {/* Ribbon for completed lesson */}
                  {isFinished && (
                    <span className="absolute top-4 right-4 bg-yellow-400 text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 fill-slate-900" /> HOÀN THÀNH
                    </span>
                  )}

                  <div>
                    <h3 className="text-3xl font-black tracking-wide leading-tight drop-shadow-sm">
                      {lesson.title}
                    </h3>
                    <h4 className="text-lg font-bold opacity-90 drop-shadow-sm">
                      {lesson.vietnameseTitle}
                    </h4>
                    <p className="mt-3 text-sm opacity-85 font-medium max-w-[85%]">
                      {lesson.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-xs font-black bg-white/20 px-3 py-1 rounded-full border border-white/30 backdrop-blur-sm">
                      {lesson.words.length} TỪ VỰNG
                    </span>
                    <span className="bg-white text-slate-800 text-sm font-extrabold px-4 py-2 rounded-2xl shadow-md group-hover:bg-slate-100 transition duration-200">
                      Học ngay! 🚀
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          /* Immersive Word Slide View */
          <motion.div
            key="word-slider"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center"
          >
            {/* Header with Title */}
            <div className="text-center mb-6">
              <h2 className="text-3xl font-extrabold text-slate-800">
                {selectedLesson.title}
              </h2>
              <span className="text-md text-pink-500 font-bold">
                {selectedLesson.vietnameseTitle}
              </span>
            </div>

            {/* Main Interactive Word Card Card */}
            <div className="w-full flex items-center justify-between gap-2 max-w-xl">
              {/* Prev Button */}
              <button
                id="btn-prev-word"
                onClick={handlePrevWord}
                className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 text-slate-600 rounded-full shadow-lg hover:bg-slate-50 hover:scale-110 active:scale-95 transition"
              >
                <ChevronLeft className="w-6 h-6 stroke-[3]" />
              </button>

              {/* Central Card */}
              <motion.div
                key={selectedLesson.words[currentWordIndex].id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                onClick={() => pronounceWord(selectedLesson.words[currentWordIndex])}
                className="flex-1 max-w-sm bg-white border-4 border-pink-200 rounded-[3rem] shadow-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-pink-300 transition duration-300 relative group overflow-hidden"
              >
                {/* Decorative background circle */}
                <div className="absolute top-[-50px] right-[-50px] w-36 h-36 bg-pink-50 rounded-full group-hover:scale-110 transition duration-300 -z-0 pointer-events-none" />

                {/* Big cute visual image (Emoji wrapper) */}
                <span className="text-9xl mb-6 transform group-hover:scale-110 active:scale-95 duration-200 select-none z-10 block">
                  {selectedLesson.words[currentWordIndex].image}
                </span>

                {/* English Word with highlighted spelled letters */}
                <div className="flex justify-center flex-wrap gap-1 mb-2 z-10">
                  {selectedLesson.words[currentWordIndex].word.split("").map((letter, idx) => {
                    const isActive = spellingIndex === idx;
                    return (
                      <motion.span
                        key={idx}
                        animate={isActive ? { y: [-15, 0], scale: 1.3 } : { y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 350, damping: 12 }}
                        className={`text-4xl md:text-5xl font-black tracking-wider uppercase ${
                          isActive
                            ? "text-yellow-500 scale-125 font-black drop-shadow"
                            : "text-slate-800"
                        }`}
                      >
                        {letter}
                      </motion.span>
                    );
                  })}
                </div>

                {/* Phonetics & Vietnamese Meaning */}
                <div className="text-center z-10">
                  <p className="text-slate-400 font-mono text-sm tracking-wide mb-1">
                    {selectedLesson.words[currentWordIndex].phonetic}
                  </p>
                  <p className="text-xl font-extrabold text-pink-500 bg-pink-50 px-4 py-1 rounded-full inline-block border border-pink-100">
                    {selectedLesson.words[currentWordIndex].vietnamese}
                  </p>
                </div>

                {/* Prompt hint */}
                <div className="mt-6 flex items-center gap-1.5 text-xs font-black text-slate-400 tracking-wider uppercase animate-pulse">
                  <Volume2 className="w-4 h-4 text-pink-400" /> Nghe cô đọc nè!
                </div>
              </motion.div>

              {/* Next Button */}
              <button
                id="btn-next-word"
                onClick={handleNextWord}
                className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 text-slate-600 rounded-full shadow-lg hover:bg-slate-50 hover:scale-110 active:scale-95 transition"
              >
                <ChevronRight className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            {/* Slider Dots */}
            <div className="flex gap-2 mt-4">
              {selectedLesson.words.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-3 rounded-full transition-all duration-300 ${
                    idx === currentWordIndex ? "w-8 bg-pink-500" : "w-3 bg-slate-200"
                  }`}
                />
              ))}
            </div>

            {/* Bảng tập viết kỳ diệu (Magic Writing Pad) */}
            <div className="w-full max-w-sm mt-6 bg-slate-100 border-4 border-pink-200 rounded-[2rem] p-4 shadow-lg flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-2 px-1">
                <span className="text-slate-700 text-sm font-extrabold flex items-center gap-1.5">
                  ✍️ Bảng Tập Viết Của Bé
                </span>
                <div className="flex items-center gap-1.5">
                  {chalks.map((chalk) => (
                    <button
                      key={chalk.color}
                      onClick={() => setBrushColor(chalk.color)}
                      style={{ backgroundColor: chalk.color }}
                      className={`w-5 h-5 rounded-full border-2 ${
                        brushColor === chalk.color ? "border-slate-400 scale-110" : "border-white"
                      } transition`}
                      title={chalk.name}
                    />
                  ))}
                  <button
                    onClick={clearCanvas}
                    className="ml-2 text-xs bg-pink-500 hover:bg-pink-600 text-white font-extrabold px-3 py-1 rounded-full shadow transition"
                  >
                    Xóa 🧼
                  </button>
                </div>
              </div>
              <canvas
                ref={canvasRef}
                width={320}
                height={150}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-36 bg-emerald-900 rounded-2xl cursor-crosshair border-4 border-amber-800 shadow-inner touch-none"
              />
            </div>

            {/* Core Action Footer */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-md">
              {/* Play pronounciation again */}
              <button
                id="btn-pronounce-again"
                onClick={() => pronounceWord(selectedLesson.words[currentWordIndex])}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-pink-100 hover:bg-pink-200 text-pink-600 border border-pink-200 font-extrabold rounded-2xl shadow-sm transition"
              >
                <Volume2 className="w-5 h-5" /> Nghe phát âm chuẩn
              </button>

              {/* Proceed to Practice Exercises */}
              <button
                id="btn-start-game-cta"
                onClick={() => onStartGame(selectedLesson.id)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-extrabold rounded-2xl shadow-lg hover:scale-105 active:scale-98 transition duration-200"
              >
                <Sparkles className="w-5 h-5 fill-white animate-bounce" /> Vừa học vừa chơi!
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
