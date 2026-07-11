import { useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Calendar, Clock, Trophy, HelpCircle, Info, Sparkles, RefreshCw, BarChart2 } from "lucide-react";
import { UserProgress, Sticker, Lesson } from "../types";
import { LESSONS, STICKERS } from "../data/curriculum";

interface ParentsDashboardProps {
  progress: UserProgress;
  onClose: () => void;
  onResetProgress: () => void;
  onSeedDemoData: () => void;
}

export default function ParentsDashboard({ progress, onClose, onResetProgress, onSeedDemoData }: ParentsDashboardProps) {
  const [activeTab, setActiveTab] = useState<"progress" | "skills" | "methods" | "stickers">("progress");

  // Format historical daily study times for a visual graph
  const getWeeklyData = () => {
    const daysOfWeek = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ Nhật"];
    const dates = [];
    const today = new Date();
    
    // Get the current week's dates starting from Monday
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Mon...
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    const data = daysOfWeek.map((dayName, idx) => {
      const targetDate = new Date(monday);
      targetDate.setDate(monday.getDate() + idx);
      const dateKey = targetDate.toISOString().split("T")[0];
      const mins = progress.dailyTime[dateKey] || 0;
      return {
        day: dayName,
        date: dateKey,
        minutes: mins,
        isFuture: targetDate > today,
      };
    });

    return data;
  };

  const weeklyData = getWeeklyData();
  const totalMinutesThisWeek = weeklyData.reduce((sum, d) => sum + d.minutes, 0);

  // Compute vocabulary completion metrics
  const totalWordsCount = LESSONS.reduce((sum, l) => sum + l.words.length, 0);
  const totalLessonsCount = LESSONS.length;

  // Compute calculated skill bars based on user records
  const calculateSkills = () => {
    // Basic calculation model
    const completedCount = progress.completedLessons.length;
    const stickerCount = progress.unlockedStickers.length;
    
    // Listening (Matching game results)
    const baseAccuracy = Object.values(progress.accuracy);
    const avgAccuracy = baseAccuracy.length > 0 
      ? Math.round(baseAccuracy.reduce((a, b) => a + b, 0) / baseAccuracy.length)
      : 0;

    const listening = avgAccuracy > 0 ? avgAccuracy : Math.min(25 + completedCount * 18, 95);
    // Recognition / Vocabulary (Lessons completed)
    const recognition = Math.min(10 + Math.round((completedCount / totalLessonsCount) * 90), 100);
    // Spelling (Stickers and spelling games)
    const spelling = Math.min(15 + stickerCount * 8 + completedCount * 5, 95);
    // Speaking / Interest (Pronunciation checks / times clicked)
    const speaking = Math.min(30 + completedCount * 15, 90);

    return [
      { name: "Listening (Kỹ năng Nghe)", percentage: listening, desc: "Khả năng nghe phát âm và nhận diện đồ vật chuẩn xác.", color: "bg-emerald-500", emoji: "🎧" },
      { name: "Recognition (Nhận diện Từ vựng)", percentage: recognition, desc: "Trí nhớ thị giác, ghép nối từ vựng tiếng Anh với đồ vật.", color: "bg-blue-500", emoji: "👀" },
      { name: "Spelling (Kỹ năng Ghép chữ)", percentage: spelling, desc: "Hiểu cấu trúc các chữ cái rời rạc tạo lập từ hoàn chỉnh.", color: "bg-pink-500", emoji: "🧩" },
      { name: "Speaking (Học theo và Phát âm)", percentage: speaking, desc: "Sự nhiệt huyết nghe cô Jenny chỉ bài và phát âm mẫu theo.", color: "bg-amber-500", emoji: "🗣️" },
    ];
  };

  const skillsList = calculateSkills();

  return (
    <div id="parents-dashboard-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-40 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        id="parents-dashboard-box"
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white border-4 border-indigo-200 rounded-[3rem] shadow-2xl w-full max-w-3xl overflow-hidden my-8"
      >
        {/* Banner header */}
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6 text-white relative">
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              id="btn-seed-data"
              onClick={onSeedDemoData}
              title="Điền tiến độ mẫu để xem biểu đồ đầy đủ"
              className="px-3 py-1.5 bg-white/20 hover:bg-white/35 text-white font-extrabold text-xs rounded-full border border-white/20 transition backdrop-blur-xs flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Tạo dữ liệu mẫu
            </button>
            <button
              id="btn-close-dashboard"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-900/30 hover:bg-slate-900/50 text-white font-extrabold text-xs rounded-full transition cursor-pointer"
            >
              Đóng lại ❌
            </button>
          </div>

          <span className="bg-white/20 text-white border border-white/30 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
            GÓC PHỤ HUYNH • THÔNG TIN CHI TIẾT
          </span>
          <h2 className="text-3xl font-black mt-2 tracking-wide drop-shadow-sm">
            Báo Cáo Học Tập Của Bé 📈
          </h2>
          <p className="text-xs text-white/85 font-medium mt-1">
            Theo dõi tiến độ, phân tích các chỉ số phát triển kỹ năng tiếng Anh và gợi ý phương pháp giáo khoa chuẩn.
          </p>
        </div>

        {/* Dashboard Tabs bar */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 overflow-x-auto gap-2">
          <button
            id="tab-progress"
            onClick={() => setActiveTab("progress")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition cursor-pointer shrink-0 ${
              activeTab === "progress"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <Calendar className="w-4 h-4" /> Tiến độ hàng tuần
          </button>
          <button
            id="tab-skills"
            onClick={() => setActiveTab("skills")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition cursor-pointer shrink-0 ${
              activeTab === "skills"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Đánh giá kỹ năng
          </button>
          <button
            id="tab-stickers"
            onClick={() => setActiveTab("stickers")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition cursor-pointer shrink-0 ${
              activeTab === "stickers"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <Trophy className="w-4 h-4" /> Kho Nhãn Dán ({progress.unlockedStickers.length})
          </button>
          <button
            id="tab-methods"
            onClick={() => setActiveTab("methods")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition cursor-pointer shrink-0 ${
              activeTab === "methods"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Phương pháp khoa học
          </button>
        </div>

        {/* Scrollable contents container */}
        <div className="p-6 max-h-[480px] overflow-y-auto bg-white">
          
          {/* TAB 1: WEEKLY PROGRESS */}
          {activeTab === "progress" && (
            <div id="panel-progress" className="space-y-6">
              {/* Core summary stat counters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-3xl text-center shadow-inner">
                  <Clock className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                  <div className="text-2xl font-black text-indigo-900">{totalMinutesThisWeek} phút</div>
                  <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Học tuần này</div>
                </div>

                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-3xl text-center shadow-inner">
                  <BookOpen className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                  <div className="text-2xl font-black text-emerald-900">
                    {progress.completedLessons.length}/{totalLessonsCount}
                  </div>
                  <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Chủ đề hoàn thành</div>
                </div>

                <div className="p-4 bg-yellow-50/50 border border-yellow-100 rounded-3xl text-center shadow-inner">
                  <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
                  <div className="text-2xl font-black text-yellow-900">⭐ {progress.stars}</div>
                  <div className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider">Ngôi sao đạt được</div>
                </div>

                <div className="p-4 bg-pink-50/50 border border-pink-100 rounded-3xl text-center shadow-inner">
                  <Sparkles className="w-6 h-6 text-pink-500 mx-auto mb-1" />
                  <div className="text-2xl font-black text-pink-900">{progress.streak} ngày</div>
                  <div className="text-[10px] text-pink-500 font-bold uppercase tracking-wider">Chuỗi liên tục</div>
                </div>
              </div>

              {/* Weekly Time Spent SVG Bar Chart */}
              <div className="p-5 border-2 border-slate-100 rounded-[2rem] bg-slate-50/50">
                <h3 className="text-base font-black text-slate-800 flex items-center gap-1.5 mb-1">
                  📊 Biểu đồ thời gian luyện tập hàng tuần
                </h3>
                <p className="text-xs text-slate-400 font-medium mb-4">
                  Phân tích thời lượng bé chủ động luyện tập các bài học tiếng Anh mỗi ngày.
                </p>

                {/* SVG Visual Bar Graph */}
                <div className="h-44 w-full flex items-end justify-between px-2 pt-6 pb-2 border-b border-slate-200">
                  {weeklyData.map((d, index) => {
                    const MAX_HEIGHT = 120; // max height in pixels for the bar
                    // Standard max 30 minutes. Scale accordingly
                    const height = d.minutes > 0 ? Math.min(MAX_HEIGHT, (d.minutes / 30) * MAX_HEIGHT) : 4;
                    const isToday = d.date === new Date().toISOString().split("T")[0];

                    return (
                      <div key={index} className="flex flex-col items-center flex-1 group relative">
                        {/* Interactive tooltip showing minutes study on hover */}
                        <div className="absolute -top-7 opacity-0 group-hover:opacity-100 bg-slate-800 text-white text-[10px] font-black px-2 py-0.5 rounded shadow transition duration-200 pointer-events-none">
                          {d.minutes} phút
                        </div>

                        {/* Visual Bar with conditional styling */}
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height }}
                          transition={{ duration: 0.8, delay: index * 0.05 }}
                          className={`w-8 md:w-10 rounded-t-lg shadow-sm transition-all ${
                            d.isFuture
                              ? "bg-slate-100 cursor-not-allowed"
                              : d.minutes === 0
                              ? "bg-slate-200"
                              : isToday
                              ? "bg-gradient-to-t from-pink-500 to-rose-400"
                              : "bg-gradient-to-t from-indigo-500 to-indigo-400"
                          }`}
                        />

                        {/* Label name */}
                        <span className={`text-[10px] font-black mt-2 ${isToday ? "text-pink-500 underline" : "text-slate-400"}`}>
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Pedagogical Check-in advice */}
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3">
                <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-black text-indigo-900 uppercase tracking-wide">Lời khuyên sư phạm trong tuần này</h4>
                  <p className="text-xs text-indigo-700 leading-relaxed mt-0.5 font-semibold">
                    {totalMinutesThisWeek >= 15 ? (
                      "Bé đã đạt tiêu chuẩn tối ưu về thời gian học tiếng Anh mỗi tuần (15-20 phút)! Đây là thời lượng phù hợp nhất cho trẻ 3-5 tuổi để tiếp thu ngôn ngữ tự nhiên mà không gây căng thẳng mệt mỏi cho thị giác."
                    ) : (
                      "Bố mẹ có thể khích lệ bé học khoảng 3-5 phút mỗi ngày cùng cô Jenny. Việc duy trì thói quen tiếp xúc tiếng Anh đều đặn mỗi ngày sẽ hiệu quả gấp nhiều lần so với học dồn một buổi dài."
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SKILLS ANALYSIS */}
          {activeTab === "skills" && (
            <div id="panel-skills" className="space-y-6">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-1.5 mb-1">
                🧬 Bản đồ năng lực phát triển tiếng Anh của bé
              </h3>
              <p className="text-xs text-slate-400 font-bold mb-4">
                Chỉ số được hệ thống tự động tổng hợp dựa trên tần suất tương tác và tỷ lệ hoàn thành chính xác các trò chơi của bé.
              </p>

              <div className="space-y-4">
                {skillsList.map((skill, idx) => (
                  <div key={idx} className="p-4 border border-slate-100 rounded-3xl bg-slate-50/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-black text-slate-700 flex items-center gap-2">
                        <span className="text-lg">{skill.emoji}</span> {skill.name}
                      </span>
                      <span className="text-sm font-black text-indigo-600">{skill.percentage}%</span>
                    </div>

                    {/* Outer Progress frame */}
                    <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden mb-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.percentage}%` }}
                        transition={{ duration: 1 }}
                        className={`h-full rounded-full ${skill.color}`}
                      />
                    </div>

                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      {skill.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: STICKERS COLLECTION */}
          {activeTab === "stickers" && (
            <div id="panel-stickers" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-800">
                    🏆 Bộ sưu tập phần thưởng của bé
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Những nhãn dán xinh xắn mà con đã nỗ lực làm bài tập để mở khóa thành công.
                  </p>
                </div>

                <span className="px-3 py-1.5 bg-yellow-100 border border-yellow-200 text-yellow-700 font-black text-xs rounded-full shadow-inner">
                  Đã mở khóa: {progress.unlockedStickers.length}/{STICKERS.length}
                </span>
              </div>

              {progress.unlockedStickers.length === 0 ? (
                <div className="text-center py-12 bg-slate-50/50 border border-dashed border-slate-200 rounded-3xl">
                  <span className="text-5xl block mb-2">🎁</span>
                  <h4 className="text-sm font-black text-slate-600">Con chưa có Nhãn dán nào</h4>
                  <p className="text-xs text-slate-400 font-medium px-6 max-w-sm mx-auto mt-1 leading-relaxed">
                    Bố mẹ hãy hướng dẫn con bấm vào "BÀI TẬP VÀ THỰC HÀNH" bên ngoài để hoàn thành 5 câu hỏi và nhận sticker phần thưởng đầu tiên nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                  {STICKERS.map((sticker) => {
                    const isUnlocked = progress.unlockedStickers.includes(sticker.id);
                    return (
                      <div
                        key={sticker.id}
                        className={`p-3 border-2 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                          isUnlocked
                            ? "border-slate-100 bg-slate-50/50 scale-100"
                            : "border-dashed border-slate-200 bg-slate-100/30 opacity-40 filter grayscale"
                        }`}
                      >
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl mb-1.5 ${isUnlocked ? sticker.color : "bg-slate-200"}`}>
                          {isUnlocked ? sticker.emoji : "❓"}
                        </div>
                        <h5 className="text-xs font-black text-slate-700 leading-tight">
                          {isUnlocked ? sticker.name : "Chưa khóa"}
                        </h5>
                        {isUnlocked && (
                          <span className="text-[9px] text-pink-500 font-black mt-0.5">
                            {sticker.vietnameseName}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PEDAGOGICAL METHODS & SCIENTIFIC PRINCIPLES */}
          {activeTab === "methods" && (
            <div id="panel-methods" className="space-y-6">
              <h3 className="text-lg font-black text-slate-800">
                🧬 Phương pháp khoa học cho trẻ mầm non (3-5 tuổi)
              </h3>
              <p className="text-xs text-slate-400 font-bold mb-4">
                Ứng dụng được thiết kế bám sát các nghiên cứu khoa học hàng đầu của Đại học Oxford và Cambridge về phát triển ngôn ngữ sớm.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl space-y-1.5">
                  <h4 className="text-xs font-black text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                    🍊 1. Học đa giác quan (Multi-Sensory)
                  </h4>
                  <p className="text-xs text-orange-800 leading-relaxed font-semibold">
                    Trẻ nhỏ nhớ tốt nhất khi kết hợp nghe âm thanh chuẩn phát âm, nhìn hình ảnh minh họa sinh động và thực hiện chạm tay tương tác. Bố mẹ hãy cho bé tự tay ấn thẻ chữ cái và lặp lại theo cô Jenny nhé.
                  </p>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-1.5">
                  <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                    🌱 2. Khen thưởng tích cực (Positive Feedback)
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed font-semibold">
                    Tính năng nhận sticker ngẫu nhiên sau khi hoàn thành bài tập tạo cơ chế kích thích hưng phấn dopamine tự nhiên, giúp con hứng thú quay lại học mỗi ngày. Hãy khen con giỏi khi con được sticker mới nhé.
                  </p>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl space-y-1.5">
                  <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                    🪁 3. Học thông qua trò chơi (Gamification)
                  </h4>
                  <p className="text-xs text-blue-800 leading-relaxed font-semibold">
                    Bé từ 3-5 tuổi không thể tiếp thu bài giảng học thuộc lòng khô khan. Hệ thống trò chơi Pop bong bóng chữ cái, tìm hình đúng giúp rèn luyện phản xạ ngôn ngữ nhanh, kích thích trí tò mò bản năng của trẻ.
                  </p>
                </div>

                <div className="p-4 bg-pink-50 border border-pink-100 rounded-2xl space-y-1.5">
                  <h4 className="text-xs font-black text-pink-900 uppercase tracking-wider flex items-center gap-1.5">
                    🧸 4. Không áp lực, bồi đắp tự nhiên
                  </h4>
                  <p className="text-xs text-pink-800 leading-relaxed font-semibold">
                    Chúng tôi không dùng điểm trừ hay âm thanh phạt đáng sợ khi bé làm sai. Khi chọn đáp án sai, cô Jenny chỉ nhẹ nhàng động viên tìm lại, tránh gây tổn thương tâm lý hay sợ hãi cho trẻ khi học tiếng Anh.
                  </p>
                </div>
              </div>

              {/* Weekly Homework / Activities suggests */}
              <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-3xl">
                <h4 className="text-sm font-black text-indigo-900 flex items-center gap-1.5 mb-1">
                  💡 Gợi ý hoạt động thực hành cùng con tuần này
                </h4>
                <p className="text-xs text-indigo-700 leading-relaxed font-semibold">
                  Mỗi tối trước khi đi ngủ, bố mẹ hãy mở phần "Kho Nhãn Dán", cùng con chỉ vào từng hình con vật/trái cây đã được mở khóa, và hỏi bé: <span className="text-pink-600 font-extrabold font-mono">"What is this?"</span> hoặc nói <span className="text-pink-600 font-extrabold">"Let's count how many stars you have!"</span> để rèn luyện thói quen tư duy tiếng Anh trực diện cho bé nhé!
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Action Footer for settings / resets */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            JoyEnglish Applet • Johnquang168@gmail.com
          </p>

          <button
            id="btn-reset-progress"
            onClick={onResetProgress}
            className="text-rose-500 hover:text-rose-600 font-extrabold text-xs transition border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full cursor-pointer"
          >
            Xóa hết dữ liệu & Học lại từ đầu ⚠️
          </button>
        </div>
      </motion.div>
    </div>
  );
}
