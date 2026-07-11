import { motion } from "motion/react";

export type TeacherState = "idle" | "talking" | "pointing" | "cheering" | "thinking";

interface TeacherJennyProps {
  state: TeacherState;
  bubbleText?: string;
  bubbleTranslation?: string;
  className?: string;
}

export default function TeacherJenny({
  state = "idle",
  bubbleText,
  bubbleTranslation,
  className = "",
}: TeacherJennyProps) {
  // Determine avatar face and gestures based on state
  const getTeacherVisuals = () => {
    switch (state) {
      case "talking":
        return {
          emoji: "👩‍🏫",
          bgColor: "bg-teal-100 border-teal-300",
          ringColor: "ring-teal-200",
          expression: "🗣️",
          hand: "👋",
        };
      case "pointing":
        return {
          emoji: "👩‍🏫",
          bgColor: "bg-indigo-100 border-indigo-300",
          ringColor: "ring-indigo-200",
          expression: "✨",
          hand: "👉",
        };
      case "cheering":
        return {
          emoji: "👩‍🏫",
          bgColor: "bg-yellow-100 border-yellow-300",
          ringColor: "ring-yellow-200",
          expression: "🌟",
          hand: "🙌",
        };
      case "thinking":
        return {
          emoji: "👩‍🏫",
          bgColor: "bg-amber-100 border-amber-300",
          ringColor: "ring-amber-200",
          expression: "🤔",
          hand: "☝️",
        };
      case "idle":
      default:
        return {
          emoji: "👩‍🏫",
          bgColor: "bg-pink-100 border-pink-300",
          ringColor: "ring-pink-200",
          expression: "😊",
          hand: "💖",
        };
    }
  };

  const visuals = getTeacherVisuals();

  return (
    <div id="teacher-jenny-container" className={`flex flex-col items-center md:flex-row gap-4 p-4 ${className}`}>
      {/* Speech Bubble */}
      {bubbleText && (
        <motion.div
          id="teacher-speech-bubble"
          initial={{ opacity: 0, scale: 0.8, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative order-2 md:order-1 max-w-sm bg-white border-2 border-pink-200 rounded-3xl p-4 shadow-lg"
        >
          {/* Arrow pointing to teacher */}
          <div className="absolute top-1/2 -translate-y-1/2 right-full translate-x-[2px] hidden md:block">
            <div className="w-4 h-4 bg-white border-l-2 border-b-2 border-pink-200 rotate-45 transform origin-top-right"></div>
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -translate-y-[2px] block md:hidden">
            <div className="w-4 h-4 bg-white border-r-2 border-b-2 border-pink-200 rotate-45 transform origin-center"></div>
          </div>

          <p className="text-xl font-bold text-slate-800 tracking-wide text-center md:text-left leading-relaxed">
            "{bubbleText}"
          </p>
          {bubbleTranslation && (
            <p className="mt-1 text-sm font-semibold text-pink-500 text-center md:text-left">
              ({bubbleTranslation})
            </p>
          )}
        </motion.div>
      )}

      {/* Teacher Avatar */}
      <div className="relative order-1 md:order-2 flex flex-col items-center">
        <motion.div
          id="teacher-avatar-frame"
          animate={
            state === "cheering"
              ? { y: [0, -15, 0], scale: [1, 1.05, 1] }
              : state === "talking"
              ? { y: [0, -4, 0] }
              : { y: [0, -2, 0] }
          }
          transition={
            state === "cheering"
              ? { repeat: Infinity, duration: 0.6, ease: "easeInOut" }
              : state === "talking"
              ? { repeat: Infinity, duration: 1, ease: "easeInOut" }
              : { repeat: Infinity, duration: 2, ease: "easeInOut" }
          }
          className={`w-28 h-28 ${visuals.bgColor} border-4 rounded-full flex items-center justify-center relative shadow-xl ring-8 ${visuals.ringColor} transition-colors duration-300`}
        >
          {/* Expression/Sparkle indicator */}
          <motion.span
            animate={state === "talking" ? { scale: [1, 1.2, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="absolute -top-1 -right-1 text-2xl"
          >
            {visuals.expression}
          </motion.span>

          {/* Teacher's hand greeting/pointing */}
          <motion.span
            animate={
              state === "cheering"
                ? { y: [0, -8, 0], rotate: [0, 15, -15, 0] }
                : state === "talking"
                ? { rotate: [0, 10, -10, 0] }
                : {}
            }
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute -bottom-2 -left-1 text-3xl select-none"
          >
            {visuals.hand}
          </motion.span>

          {/* Actual Teacher Character Illustration */}
          <div className="relative flex flex-col items-center">
            {/* Cute glasses/accessory wrapper */}
            <span className="text-6xl filter drop-shadow select-none">{visuals.emoji}</span>
          </div>

          {/* Animated speaking mouth wrapper */}
          {state === "talking" && (
            <motion.div
              animate={{ scaleY: [0.5, 1.2, 0.5] }}
              transition={{ repeat: Infinity, duration: 0.3 }}
              className="absolute bottom-5 w-4 h-2 bg-rose-500 rounded-full"
            />
          )}
        </motion.div>

        <span className="mt-2 px-3 py-0.5 bg-pink-500 text-white text-xs font-bold rounded-full shadow-md uppercase tracking-wider">
          Cô Jenny 👩‍🏫
        </span>
      </div>
    </div>
  );
}
