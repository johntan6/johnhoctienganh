import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Sparkles, Volume2, CheckCircle2, XCircle, Award } from "lucide-react";
import { Lesson, Word, Sticker, GameType } from "../types";
import { LESSONS, STICKERS } from "../data/curriculum";
import TeacherJenny, { TeacherState } from "./TeacherJenny";
import { speechService } from "../utils/speech";
import { audioSynth } from "../utils/audio";

interface GameViewProps {
  lessonId: string;
  onBackToMenu: () => void;
  onRewardEarned: (starsEarned: number, unlockedSticker: Sticker, scorePct: number) => void;
}

export default function GameView({ lessonId, onBackToMenu, onRewardEarned }: GameViewProps) {
  const lesson = LESSONS.find((l) => l.id === lessonId) || LESSONS[0];
  
  // Game state
  const [gameStep, setGameStep] = useState<"intro" | "playing" | "summary">("intro");
  const [gameType, setGameType] = useState<GameType>("match");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);

  // Puzzle spelling state
  const [puzzleAnswer, setPuzzleAnswer] = useState<string[]>([]); // active characters filled
  const [puzzlePool, setPuzzlePool] = useState<{ id: string; char: string; used: boolean }[]>([]);

  // Bubble game state
  const [bubbleTargets, setBubbleTargets] = useState<{ id: string; letter: string; color: string; x: number; y: number }[]>([]);
  const [bubbleRequired, setBubbleRequired] = useState<string>("");

  // Teacher status
  const [teacherState, setTeacherState] = useState<TeacherState>("idle");
  const [teacherBubble, setTeacherBubble] = useState("Are you ready for a fun challenge, my little friend?");
  const [teacherTranslation, setTeacherTranslation] = useState("Bé đã sẵn sàng tham gia thử thách cực vui chưa nào?");

  // Total questions in a round
  const TOTAL_QUESTIONS = 5;
  const [questionList, setQuestionList] = useState<Word[]>([]);

  // Stickers randomizer
  const [earnedSticker, setEarnedSticker] = useState<Sticker | null>(null);
  const [giftBoxOpened, setGiftBoxOpened] = useState(false);

  // Generate unique randomized questions
  useEffect(() => {
    // Pick 5 random vocabulary items from current lesson (allow repeats if lesson has fewer than 5 words)
    const items: Word[] = [];
    const sourceWords = [...lesson.words];
    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
      if (sourceWords.length > 0) {
        const randIdx = Math.floor(Math.random() * sourceWords.length);
        items.push(sourceWords[randIdx]);
        // Avoid repeating until all words are selected once
        if (lesson.words.length >= TOTAL_QUESTIONS) {
          sourceWords.splice(randIdx, 1);
        }
      }
    }
    setQuestionList(items);
  }, [lesson]);

  // Handle Game Starting
  const handleStartGame = (selectedType: GameType) => {
    setGameType(selectedType);
    setGameStep("playing");
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setWrongAttempts([]);
    setGiftBoxOpened(false);
    audioSynth.playClick();
    
    // Set first question
    setTimeout(() => {
      setupQuestion(0, selectedType);
    }, 100);
  };

  // Setup current question details
  const setupQuestion = (qIndex: number, type: GameType = gameType) => {
    if (qIndex >= TOTAL_QUESTIONS) {
      handleFinishGame();
      return;
    }

    const currentWord = questionList[qIndex];
    if (!currentWord) return;

    setSelectedAnswer(null);
    setWrongAttempts([]);
    setPuzzleAnswer([]);

    if (type === "match") {
      setTeacherState("talking");
      setTeacherBubble(`Where is the "${currentWord.word}"?`);
      setTeacherTranslation(`Bé hãy tìm hình: "${currentWord.vietnamese}" nhé!`);
      // Speak the prompt in English, then Vietnamese
      speechService.speak(`Where is the ${currentWord.word}?`, undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese(`Bé hãy tìm hình: ${currentWord.vietnamese} nhé!`);
        }, 400);
      });
    } 
    else if (type === "spell") {
      setTeacherState("pointing");
      setTeacherBubble(`Let's spell "${currentWord.word.toUpperCase()}"!`);
      setTeacherTranslation(`Cùng ghép chữ nhé: "${currentWord.vietnamese}"`);
      speechService.speak(`Let's spell ${currentWord.word}`, undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese(`Cùng ghép chữ nhé: ${currentWord.vietnamese}`);
        }, 400);
      });

      // Scramble letters for letters pool
      const chars = currentWord.word.toUpperCase().split("");
      const scrambled = chars
        .map((char, index) => ({ id: `${char}-${index}-${Math.random()}`, char, used: false }))
        .sort(() => Math.random() - 0.5);
      setPuzzlePool(scrambled);
    } 
    else if (type === "bubble") {
      const correctChar = currentWord.word.charAt(0).toUpperCase();
      setBubbleRequired(correctChar);
      setTeacherState("talking");
      setTeacherBubble(`Pop the bubble with letter "${correctChar}"!`);
      setTeacherTranslation(`Hãy làm vỡ bong bóng chứa chữ: "${correctChar}" nhé!`);
      speechService.speak(`Pop the bubble with letter ${correctChar}`, undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese(`Hãy làm vỡ bong bóng chứa chữ: ${correctChar} nhé!`);
        }, 400);
      });

      // Generate randomized bubbles
      const poolLetters = [correctChar, "A", "B", "C", "D", "E", "F", "O", "T", "S", "H", "K", "M", "N", "U", "V"];
      const bubbles = Array.from({ length: 6 }).map((_, i) => {
        const letter = i === 0 ? correctChar : poolLetters[Math.floor(Math.random() * poolLetters.length)];
        return {
          id: `bubble-${i}-${Math.random()}`,
          letter,
          color: ["bg-red-300", "bg-blue-300", "bg-green-300", "bg-yellow-300", "bg-purple-300", "bg-pink-300"][i % 6],
          x: Math.floor(Math.random() * 60) + 20, // percentage from left
          y: Math.floor(Math.random() * 50) + 10, // percentage from top
        };
      }).sort(() => Math.random() - 0.5);
      setBubbleTargets(bubbles);
    }
  };

  // Click handler for PICTURE MATCH GAME
  const handleSelectMatchAnswer = (answerWord: Word) => {
    if (selectedAnswer) return; // block further clicks on this round
    const currentWord = questionList[currentQuestion];

    if (answerWord.id === currentWord.id) {
      // Correct!
      setSelectedAnswer(answerWord.id);
      setScore((prev) => prev + 1);
      setTeacherState("cheering");
      setTeacherBubble(`Amazing! Correct, it's "${currentWord.word}"! 🌟`);
      setTeacherTranslation(`Đúng rồi! Là "${currentWord.vietnamese}"! 🌟`);
      audioSynth.playCorrect();
      setShowConfetti(true);

      // Speak English, then Vietnamese translation, then writing prompt
      speechService.speak(currentWord.word, undefined, () => {
        setTimeout(() => {
          setTeacherState("talking");
          setTeacherBubble(`"${currentWord.word}" means "${currentWord.vietnamese}"`);
          setTeacherTranslation(`Có nghĩa là: "${currentWord.vietnamese}"`);
          speechService.speakVietnamese(currentWord.vietnamese, undefined, () => {
            setTimeout(() => {
              const instructText = "Các em hãy viết giống như trên theo cô nhé";
              setTeacherState("pointing");
              setTeacherBubble(`Now write like me: "${currentWord.word.toUpperCase()}"!`);
              setTeacherTranslation(`${instructText}! ✍️`);
              speechService.speakVietnamese(instructText, undefined, () => {
                setTimeout(() => {
                  setTeacherState("idle");
                }, 1000);
              });
            }, 600);
          });
        }, 800);
      });

      // Transition to next question after delay (longer to fit audio feedback)
      setTimeout(() => {
        setShowConfetti(false);
        const nextQ = currentQuestion + 1;
        setCurrentQuestion(nextQ);
        setupQuestion(nextQ);
      }, 5800);
    } else {
      // Incorrect
      setWrongAttempts((prev) => [...prev, answerWord.id]);
      setTeacherState("thinking");
      setTeacherBubble(`Ooh, that's close! Let's try again!`);
      setTeacherTranslation(`Gần đúng rồi bé ơi! Thử lại xem sao nhé!`);
      audioSynth.playWrong();
      speechService.speak("Ooh, that's close! Let's try again!", undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese("Gần đúng rồi bé ơi! Thử lại xem sao nhé!");
        }, 400);
      });
    }
  };

  // Click handler for SPELLING PUZZLE
  const handlePuzzleTileClick = (tile: { id: string; char: string; used: boolean }, poolIdx: number) => {
    if (tile.used) return;
    const currentWord = questionList[currentQuestion];
    const targetChar = currentWord.word.toUpperCase().charAt(puzzleAnswer.length);

    if (tile.char === targetChar) {
      // Correct character in sequence
      audioSynth.playPop();
      const updatedPool = [...puzzlePool];
      updatedPool[poolIdx].used = true;
      setPuzzlePool(updatedPool);

      const updatedAnswer = [...puzzleAnswer, tile.char];
      setPuzzleAnswer(updatedAnswer);

      // Verify if word is finished
      if (updatedAnswer.join("") === currentWord.word.toUpperCase()) {
        // Complete word!
        setScore((prev) => prev + 1);
        setTeacherState("cheering");
        setTeacherBubble(`Brilliant! You spelled "${currentWord.word}"! 🎉`);
        setTeacherTranslation(`Tuyệt vời! Bé đã ghép thành công chữ "${currentWord.word}"! 🎉`);
        audioSynth.playCorrect();
        setShowConfetti(true);

        // Speak English, then Vietnamese translation, then writing prompt
        speechService.speak(currentWord.word, undefined, () => {
          setTimeout(() => {
            setTeacherState("talking");
            setTeacherBubble(`"${currentWord.word}" means "${currentWord.vietnamese}"`);
            setTeacherTranslation(`Có nghĩa là: "${currentWord.vietnamese}"`);
            speechService.speakVietnamese(currentWord.vietnamese, undefined, () => {
              setTimeout(() => {
                const instructText = "Các em hãy viết giống như trên theo cô nhé";
                setTeacherState("pointing");
                setTeacherBubble(`Now write like me: "${currentWord.word.toUpperCase()}"!`);
                setTeacherTranslation(`${instructText}! ✍️`);
                speechService.speakVietnamese(instructText, undefined, () => {
                  setTimeout(() => {
                    setTeacherState("idle");
                  }, 1000);
                });
              }, 600);
            });
          }, 800);
        });

        setTimeout(() => {
          setShowConfetti(false);
          const nextQ = currentQuestion + 1;
          setCurrentQuestion(nextQ);
          setupQuestion(nextQ);
        }, 5800);
      }
    } else {
      // Incorrect letter choice
      audioSynth.playWrong();
      setTeacherState("thinking");
      setTeacherBubble(`That letter is not next! Try another one!`);
      setTeacherTranslation(`Chữ cái này chưa đúng rồi! Bé chọn chữ khác xem sao nhé!`);
      speechService.speak("That letter is not next! Try another one!", undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese("Chữ cái này chưa đúng rồi! Bé chọn chữ khác xem sao nhé!");
        }, 400);
      });
    }
  };

  // Click handler for BUBBLE POP GAME
  const handleBubblePop = (bubbleId: string, letter: string) => {
    if (selectedAnswer) return;
    audioSynth.playPop();

    // Remove popped bubble visually
    setBubbleTargets((prev) => prev.filter((b) => b.id !== bubbleId));

    if (letter === bubbleRequired) {
      // Match found!
      setSelectedAnswer(bubbleRequired);
      setScore((prev) => prev + 1);
      setTeacherState("cheering");
      setTeacherBubble(`Popped! You found letter "${bubbleRequired}"! 🎈`);
      setTeacherTranslation(`Bộp! Bé đã xuất sắc bắn vỡ chữ "${bubbleRequired}"! 🎈`);
      audioSynth.playCorrect();
      setShowConfetti(true);

      const currentWord = questionList[currentQuestion];
      if (currentWord) {
        // Speak English, then Vietnamese translation, then writing prompt
        speechService.speak(currentWord.word, undefined, () => {
          setTimeout(() => {
            setTeacherState("talking");
            setTeacherBubble(`"${currentWord.word}" means "${currentWord.vietnamese}"`);
            setTeacherTranslation(`Có nghĩa là: "${currentWord.vietnamese}"`);
            speechService.speakVietnamese(currentWord.vietnamese, undefined, () => {
              setTimeout(() => {
                const instructText = "Các em hãy viết giống như trên theo cô nhé";
                setTeacherState("pointing");
                setTeacherBubble(`Now write like me: "${currentWord.word.toUpperCase()}"!`);
                setTeacherTranslation(`${instructText}! ✍️`);
                speechService.speakVietnamese(instructText, undefined, () => {
                  setTimeout(() => {
                    setTeacherState("idle");
                  }, 1000);
                });
              }, 600);
            });
          }, 800);
        });
      }

      // Transition to next question after delay (longer to fit audio feedback)
      setTimeout(() => {
        setShowConfetti(false);
        const nextQ = currentQuestion + 1;
        setCurrentQuestion(nextQ);
        setupQuestion(nextQ);
      }, 5800);
    } else {
      // Popped wrong bubble
      setTeacherState("thinking");
      setTeacherBubble(`Oops! Pop bubble with "${bubbleRequired}"!`);
      setTeacherTranslation(`Ôi! Con cần bóp bong bóng chứa chữ "${bubbleRequired}" cơ!`);
      speechService.speak(`Oops! Pop bubble with ${bubbleRequired}!`, undefined, () => {
        setTimeout(() => {
          speechService.speakVietnamese(`Ôi! Con cần bóp bong bóng chứa chữ ${bubbleRequired} cơ!`);
        }, 400);
      });
    }
  };

  // Game complete action
  const handleFinishGame = () => {
    setGameStep("summary");
    setTeacherState("cheering");
    const engText = "Amazing job! You completed the practice! Open your gift box!";
    const vieText = "Chúc mừng bé đã hoàn thành luyện tập! Hãy mở hộp quà của mình nhé!";
    setTeacherBubble(engText);
    setTeacherTranslation(vieText);
    audioSynth.playFanfare();

    speechService.speak(engText, undefined, () => {
      setTimeout(() => {
        speechService.speakVietnamese(vieText);
      }, 400);
    });

    // Select a random sticker reward
    const randSticker = STICKERS[Math.floor(Math.random() * STICKERS.length)];
    setEarnedSticker(randSticker);
  };

  // Action to reveal gift sticker
  const handleOpenGiftBox = () => {
    if (giftBoxOpened) return;
    setGiftBoxOpened(true);
    audioSynth.playCorrect();
    setTeacherState("cheering");
    const engText = `Hooray! You won the "${earnedSticker?.name}" Sticker!`;
    const vieText = `Aaa! Bé nhận được nhãn dán: "${earnedSticker?.vietnameseName}"!`;
    setTeacherBubble(engText);
    setTeacherTranslation(vieText);

    speechService.speak(engText, undefined, () => {
      setTimeout(() => {
        speechService.speakVietnamese(vieText);
      }, 400);
    });

    // Callback to persist reward to central state
    const starsEarned = score * 2; // e.g. 2 stars per correct answer
    const scorePct = (score / TOTAL_QUESTIONS) * 100;
    if (earnedSticker) {
      onRewardEarned(starsEarned, earnedSticker, scorePct);
    }
  };

  // Setup options for MATCH GAME (1 correct, 2 randomized from other words)
  const getMatchOptions = () => {
    const currentWord = questionList[currentQuestion];
    if (!currentWord) return [];

    const choices = [currentWord];
    const filtered = lesson.words.filter((w) => w.id !== currentWord.id);
    
    // Add 2 random wrong choices
    const shuffledWrong = [...filtered].sort(() => Math.random() - 0.5);
    if (shuffledWrong[0]) choices.push(shuffledWrong[0]);
    if (shuffledWrong[1]) choices.push(shuffledWrong[1]);

    // Shuffle final 3 choices
    return choices.sort(() => Math.random() - 0.5);
  };

  return (
    <div id="game-view" className="w-full max-w-4xl mx-auto px-4 py-6 relative overflow-hidden">
      {/* Confetti canvas animation effect using framer-motion */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden flex justify-center">
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -50, x: Math.random() * 400 - 200, rotate: 0 }}
              animate={{
                y: 800,
                x: Math.random() * 400 - 200 + (Math.random() * 100 - 50),
                rotate: 360,
              }}
              transition={{ duration: 2.5, ease: "easeOut" }}
              className={`absolute w-3.5 h-3.5 rounded-full`}
              style={{
                backgroundColor: ["#F43F5E", "#10B981", "#3B82F6", "#F59E0B", "#EC4899", "#8B5CF6"][i % 6],
                left: `${10 + Math.random() * 80}%`,
              }}
            />
          ))}
        </div>
      )}

      {/* Header back button */}
      <div className="flex items-center justify-between mb-6">
        <button
          id="btn-quit-game"
          onClick={onBackToMenu}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-2xl shadow-md hover:bg-slate-50 transition"
        >
          <ArrowLeft className="w-5 h-5 text-teal-500" />
          Thoát luyện tập
        </button>

        <div className="px-4 py-1 bg-teal-50 border border-teal-200 rounded-full text-sm font-extrabold text-teal-600">
          Chủ đề: {lesson.vietnameseTitle}
        </div>
      </div>

      {/* Teacher Row at top */}
      <div className="mb-6 flex justify-center bg-teal-50/50 border border-teal-100 rounded-3xl p-2 shadow-sm">
        <TeacherJenny
          state={teacherState}
          bubbleText={teacherBubble}
          bubbleTranslation={teacherTranslation}
        />
      </div>

      {/* Core Game Layout State Machine */}
      <AnimatePresence mode="wait">
        {gameStep === "intro" && (
          /* Introduction Screen: Pick Game Type */
          <motion.div
            key="game-intro"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white border-4 border-teal-200 rounded-[3rem] p-8 shadow-xl text-center max-w-xl mx-auto"
          >
            <h2 className="text-3xl font-black text-slate-800 tracking-wide mb-2">
              🎉 Sân Chơi Thực Hành!
            </h2>
            <p className="text-slate-500 font-bold mb-6 text-sm md:text-base">
              Vừa vui chơi vừa nhớ bài thật lâu nhé bé yêu! Hãy chọn 1 trò chơi:
            </p>

            <div className="grid grid-cols-1 gap-4 mb-6">
              {/* Match Game Button */}
              <button
                id="btn-play-match"
                onClick={() => handleStartGame("match")}
                className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-100 to-emerald-50 border-2 border-emerald-300 rounded-3xl text-left hover:scale-103 transition duration-200 group cursor-pointer"
              >
                <span className="text-4xl bg-emerald-200 p-2 rounded-2xl group-hover:scale-110 transition">🦁</span>
                <div>
                  <h4 className="text-lg font-black text-emerald-800">Tìm hình đúng (Picture Match)</h4>
                  <p className="text-xs text-emerald-600 font-bold">Nghe tên tiếng Anh và chọn hình ảnh chính xác của con vật/trái cây.</p>
                </div>
              </button>

              {/* Bubble Pop Button */}
              <button
                id="btn-play-bubble"
                onClick={() => handleStartGame("bubble")}
                className="flex items-center gap-4 p-4 bg-gradient-to-r from-sky-100 to-sky-50 border-2 border-sky-300 rounded-3xl text-left hover:scale-103 transition duration-200 group cursor-pointer"
              >
                <span className="text-4xl bg-sky-200 p-2 rounded-2xl group-hover:scale-110 transition">🎈</span>
                <div>
                  <h4 className="text-lg font-black text-sky-800">Bắn bóng chữ cái (Bubble Pop)</h4>
                  <p className="text-xs text-sky-600 font-bold">Làm vỡ những trái bóng chứa chữ cái theo yêu cầu của cô Jenny.</p>
                </div>
              </button>

              {/* Word Spelling Puzzle Button */}
              <button
                id="btn-play-spell"
                onClick={() => handleStartGame("spell")}
                className="flex items-center gap-4 p-4 bg-gradient-to-r from-pink-100 to-pink-50 border-2 border-pink-300 rounded-3xl text-left hover:scale-103 transition duration-200 group cursor-pointer"
              >
                <span className="text-4xl bg-pink-200 p-2 rounded-2xl group-hover:scale-110 transition">🧩</span>
                <div>
                  <h4 className="text-lg font-black text-pink-800">Ghép chữ vui nhộn (Word Puzzle)</h4>
                  <p className="text-xs text-pink-600 font-bold">Lắp ráp các miếng ghép chữ cái rời rạc để tạo thành từ vựng hoàn chỉnh.</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {gameStep === "playing" && (
          /* Active Playing Stage */
          <motion.div
            key="game-playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full flex flex-col items-center"
          >
            {/* Score & Progress Tracker */}
            <div className="w-full max-w-xl flex items-center justify-between gap-4 mb-6">
              <span className="text-sm font-extrabold text-slate-500 uppercase tracking-wider">
                Câu hỏi: {currentQuestion + 1}/{TOTAL_QUESTIONS}
              </span>

              {/* Bullet style indicator dots */}
              <div className="flex gap-1.5 flex-1 mx-4">
                {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 rounded-full flex-1 transition-all duration-300 ${
                      i < currentQuestion
                        ? "bg-emerald-500"
                        : i === currentQuestion
                        ? "bg-teal-400 animate-pulse"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>

              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 border border-yellow-200 font-black rounded-full text-sm">
                ⭐ {score} điểm
              </span>
            </div>

            {/* MAIN GAME BOARD AREA */}
            <div className="w-full max-w-xl min-h-[300px] bg-white border-4 border-teal-100 rounded-[3rem] p-6 shadow-xl flex flex-col items-center justify-center relative">
              {questionList[currentQuestion] && (
                <>
                  {/* GAME 1: MATCH GAME */}
                  {gameType === "match" && (
                    <div id="game-match-board" className="w-full flex flex-col items-center">
                      {/* Hear Pronounciation audio guide button */}
                      <button
                        id="btn-replay-match-audio"
                        onClick={() => speechService.speak(questionList[currentQuestion].word)}
                        className="mb-6 flex items-center gap-2 px-5 py-2 bg-teal-50 border border-teal-200 text-teal-600 font-black rounded-full hover:bg-teal-100 transition text-sm animate-bounce cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" /> Nghe lại từ vựng
                      </button>

                      {/* Options grid */}
                      <div className="grid grid-cols-3 gap-3 w-full">
                        {getMatchOptions().map((opt) => {
                          const isWrong = wrongAttempts.includes(opt.id);
                          const isCorrect = selectedAnswer === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              id={`choice-match-${opt.id}`}
                              disabled={!!selectedAnswer}
                              onClick={() => handleSelectMatchAnswer(opt)}
                              whileHover={!selectedAnswer && !isWrong ? { scale: 1.05 } : {}}
                              whileTap={!selectedAnswer && !isWrong ? { scale: 0.95 } : {}}
                              animate={isWrong ? { x: [-10, 10, -10, 10, 0] } : {}}
                              transition={{ duration: 0.4 }}
                              className={`aspect-square flex flex-col items-center justify-center rounded-[2rem] border-4 p-4 shadow-md transition relative overflow-hidden cursor-pointer ${
                                isCorrect
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                                  : isWrong
                                  ? "border-rose-300 bg-rose-50 text-rose-500"
                                  : "border-slate-100 bg-slate-50/50 hover:border-teal-200 text-slate-800"
                              }`}
                            >
                              {/* Central visual illustration */}
                              <span className="text-6xl md:text-7xl mb-2 select-none">{opt.image}</span>
                              
                              {/* Show word text ONLY if answered or is colors topic (where text labels helper is nice) */}
                              {selectedAnswer && (
                                <span className="text-sm font-black capitalize tracking-wide text-slate-700">
                                  {opt.word}
                                </span>
                              )}

                              {/* Overlay checkmarks */}
                              {isCorrect && (
                                <div className="absolute top-2 right-2 text-emerald-500">
                                  <CheckCircle2 className="w-6 h-6 fill-emerald-100" />
                                </div>
                              )}
                              {isWrong && (
                                <div className="absolute top-2 right-2 text-rose-500">
                                  <XCircle className="w-6 h-6 fill-rose-100" />
                                </div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* GAME 2: WORD PUZZLE */}
                  {gameType === "spell" && (
                    <div id="game-spell-board" className="w-full flex flex-col items-center">
                      {/* Target visual center */}
                      <div className="mb-6 flex flex-col items-center">
                        <span className="text-8xl mb-2 select-none animate-wiggle">
                          {questionList[currentQuestion].image}
                        </span>
                        <p className="text-lg font-black text-pink-500">
                          {questionList[currentQuestion].vietnamese}
                        </p>
                      </div>

                      {/* Sockets/slots representing word letters */}
                      <div className="flex gap-2 mb-8 justify-center flex-wrap">
                        {questionList[currentQuestion].word.toUpperCase().split("").map((char, idx) => {
                          const filledChar = puzzleAnswer[idx];
                          return (
                            <motion.div
                              key={idx}
                              animate={filledChar ? { scale: [0.8, 1.1, 1], rotate: [0, 5, 0] } : {}}
                              className={`w-12 h-14 md:w-14 md:h-16 flex items-center justify-center rounded-2xl border-3 text-2xl md:text-3xl font-black shadow-inner uppercase select-none ${
                                filledChar
                                  ? "bg-teal-50 border-teal-400 text-teal-600"
                                  : "bg-slate-100 border-dashed border-slate-300 text-slate-300"
                              }`}
                            >
                              {filledChar || "?"}
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Letters pool characters scrambles */}
                      <div className="flex flex-wrap gap-2.5 justify-center w-full">
                        {puzzlePool.map((tile, poolIdx) => (
                          <motion.button
                            key={tile.id}
                            id={`spell-tile-${poolIdx}`}
                            disabled={tile.used || !!selectedAnswer}
                            onClick={() => handlePuzzleTileClick(tile, poolIdx)}
                            whileHover={{ scale: 1.1, rotate: 3 }}
                            whileTap={{ scale: 0.9 }}
                            className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center text-xl md:text-2xl font-black rounded-2xl border-2 shadow transition-all duration-200 cursor-pointer ${
                              tile.used
                                ? "bg-slate-100 border-slate-200 text-slate-300 scale-90 cursor-not-allowed"
                                : "bg-gradient-to-br from-amber-300 to-yellow-400 border-yellow-500 text-slate-800 active:from-yellow-400 hover:scale-105"
                            }`}
                          >
                            {tile.char}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* GAME 3: BUBBLE POP */}
                  {gameType === "bubble" && (
                    <div id="game-bubble-board" className="w-full h-72 relative border-2 border-sky-100 bg-sky-50/30 rounded-[2rem] overflow-hidden">
                      <div className="absolute top-2 left-4 text-xs font-black text-slate-400 uppercase tracking-wide">
                        Làm vỡ bong bóng: <span className="text-pink-500 text-base font-extrabold">{bubbleRequired}</span>
                      </div>

                      <AnimatePresence>
                        {bubbleTargets.map((bubble) => (
                          <motion.button
                            key={bubble.id}
                            id={bubble.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{
                              scale: 1,
                              opacity: 0.9,
                              y: [0, -10, 10, 0],
                              x: [0, 5, -5, 0],
                            }}
                            exit={{ scale: 1.4, opacity: 0, filter: "blur(4px)" }}
                            transition={{
                              scale: { type: "spring", stiffness: 200, damping: 10 },
                              y: { repeat: Infinity, duration: 3 + Math.random() * 2, ease: "easeInOut" },
                              x: { repeat: Infinity, duration: 2.5 + Math.random() * 1.5, ease: "easeInOut" },
                              exit: { duration: 0.15 }
                            }}
                            style={{
                              position: "absolute",
                              left: `${bubble.x}%`,
                              top: `${bubble.y}%`,
                            }}
                            onClick={() => handleBubblePop(bubble.id, bubble.letter)}
                            className={`w-16 h-16 rounded-full flex items-center justify-center ${bubble.color} border-2 border-white shadow-lg backdrop-blur-xs font-black text-2xl text-slate-700 cursor-pointer`}
                          >
                            {bubble.letter}
                            {/* Shiny reflection element inside bubble */}
                            <div className="absolute top-1.5 left-2 w-3.5 h-2 bg-white/40 rounded-full" />
                          </motion.button>
                        ))}
                      </AnimatePresence>

                      {/* Success completion state indicator inside bubble container */}
                      {selectedAnswer && (
                        <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center">
                          <span className="text-8xl mb-2 animate-bounce">{questionList[currentQuestion].image}</span>
                          <span className="text-2xl font-black text-slate-700">{questionList[currentQuestion].word}</span>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}

        {gameStep === "summary" && (
          /* Lesson complete Reward Ceremony view */
          <motion.div
            key="game-summary"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="bg-white border-4 border-yellow-200 rounded-[3rem] p-8 shadow-xl text-center max-w-lg mx-auto"
          >
            {/* Completion Header badge */}
            <div className="flex justify-center mb-4">
              <span className="bg-yellow-400 text-slate-900 text-xs font-black px-4 py-1 rounded-full shadow-md flex items-center gap-1 uppercase tracking-widest">
                <Sparkles className="w-4 h-4 fill-slate-900" /> HOÀN THÀNH LUYỆN TẬP
              </span>
            </div>

            <h2 className="text-3xl font-black text-slate-800 tracking-wide mb-1">
              🎉 Bé Thật Tuyệt Vời!
            </h2>
            <p className="text-slate-500 font-bold mb-6 text-sm">
              Con đã trả lời chính xác <span className="text-teal-500 text-lg font-black">{score}/{TOTAL_QUESTIONS}</span> từ vựng xuất sắc!
            </p>

            {/* Gift Box Reveal Canvas with interactive framer-motion animations */}
            <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-100 rounded-3xl mb-6 bg-slate-50/50">
              <AnimatePresence mode="wait">
                {!giftBoxOpened ? (
                  /* GIFT BOX CLOSED STATE */
                  <motion.div
                    key="gift-box-closed"
                    initial={{ scale: 0.9 }}
                    animate={{
                      scale: [1, 1.05, 1],
                      rotate: [0, -3, 3, 0],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.5,
                      ease: "easeInOut",
                    }}
                    onClick={handleOpenGiftBox}
                    className="flex flex-col items-center cursor-pointer"
                  >
                    <span className="text-8xl select-none mb-3 filter drop-shadow-md">🎁</span>
                    <button
                      id="btn-open-gift-box"
                      className="px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-base font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition"
                    >
                      BẤT NẮP HỘP QUÀ! 💖
                    </button>
                    <p className="mt-2 text-xs text-slate-400 font-bold">Bấm vào để nhận nhãn dán bất ngờ!</p>
                  </motion.div>
                ) : (
                  /* GIFT BOX OPENED / STICKER UNLOCKED STATE */
                  <motion.div
                    key="gift-box-opened"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="mb-2">
                      <span className="bg-emerald-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
                        ĐÃ NHẬN NHÃN DÁN!
                      </span>
                    </div>

                    {earnedSticker && (
                      <div className="flex flex-col items-center">
                        <motion.div
                          animate={{ rotate: [0, 360], scale: [1, 1.1, 1] }}
                          transition={{ duration: 1 }}
                          className={`w-32 h-32 rounded-full border-4 border-white ${earnedSticker.color} shadow-lg flex items-center justify-center relative mb-4`}
                        >
                          <span className="text-7xl select-none">{earnedSticker.emoji}</span>
                          
                          {/* Sparkle decals */}
                          <div className="absolute -top-1 -left-1 text-2xl">✨</div>
                          <div className="absolute -bottom-1 -right-1 text-2xl">⭐</div>
                        </motion.div>

                        <h4 className="text-2xl font-black text-slate-800 tracking-wide mb-0.5">
                          {earnedSticker.name}
                        </h4>
                        <p className="text-pink-500 font-extrabold text-sm mb-1">
                          {earnedSticker.vietnameseName}
                        </p>
                        
                        <div className="inline-block px-3 py-0.5 bg-yellow-100 border border-yellow-200 text-yellow-700 text-xs font-black rounded-full shadow-inner mb-4">
                          Độ hiếm: {earnedSticker.rarity}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 px-4 py-1.5 bg-yellow-100 border border-yellow-200 rounded-full text-sm font-extrabold text-yellow-600 shadow-inner">
                      <Award className="w-4 h-4 fill-yellow-500 stroke-yellow-600" /> Nhận thêm: +{score * 2} ngôi sao!
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Next Step navigations */}
            <div className="flex flex-col gap-3">
              {giftBoxOpened ? (
                <button
                  id="btn-collect-reward-finish"
                  onClick={onBackToMenu}
                  className="w-full py-4 bg-gradient-to-r from-teal-400 to-emerald-500 text-white font-extrabold rounded-2xl shadow-lg hover:scale-103 active:scale-98 transition duration-200 text-lg cursor-pointer"
                >
                  Cất Sticker & Trở về 🏠
                </button>
              ) : (
                <button
                  id="btn-skip-reward"
                  onClick={onBackToMenu}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold rounded-2xl transition duration-200 text-sm"
                >
                  Bỏ qua nhãn dán
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
