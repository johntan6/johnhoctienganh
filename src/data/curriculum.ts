import { Lesson, Sticker } from "../types";

export const LESSONS: Lesson[] = [
  {
    id: "alphabet",
    title: "Magic Alphabet",
    vietnameseTitle: "Bảng chữ cái kỳ diệu",
    description: "Làm quen với các chữ cái tiếng Anh đầu tiên qua những hình ảnh ngộ nghĩnh.",
    icon: "Type",
    color: "from-amber-400 to-orange-500",
    words: [
      { id: "a", word: "Apple", vietnamese: "Quả táo", image: "🍎", phonetic: "/ˈæp.əl/" },
      { id: "b", word: "Banana", vietnamese: "Quả chuối", image: "🍌", phonetic: "/bəˈnæn.ə/" },
      { id: "c", word: "Cat", vietnamese: "Con mèo", image: "🐱", phonetic: "/kæt/" },
      { id: "d", word: "Dog", vietnamese: "Con chó", image: "🐶", phonetic: "/dɒɡ/" },
      { id: "e", word: "Elephant", vietnamese: "Con voi", image: "🐘", phonetic: "/ˈel.ɪ.fənt/" },
      { id: "f", word: "Fish", vietnamese: "Con cá", image: "🐟", phonetic: "/fɪʃ/" },
    ]
  },
  {
    id: "animals",
    title: "Happy Animals",
    vietnameseTitle: "Thế giới động vật",
    description: "Gặp gỡ những người bạn động vật siêu dễ thương và học cách gọi tên chúng.",
    icon: "PawPrint",
    color: "from-emerald-400 to-teal-500",
    words: [
      { id: "lion", word: "Lion", vietnamese: "Con sư tử", image: "🦁", phonetic: "/ˈlaɪ.ən/" },
      { id: "monkey", word: "Monkey", vietnamese: "Con khỉ", image: "🐒", phonetic: "/ˈmʌŋ.ki/" },
      { id: "rabbit", word: "Rabbit", vietnamese: "Con thỏ", image: "🐰", phonetic: "/ˈræb.ɪt/" },
      { id: "bird", word: "Bird", vietnamese: "Con chim", image: "🐦", phonetic: "/bɜːd/" },
      { id: "bear", word: "Bear", vietnamese: "Con gấu", image: "🐻", phonetic: "/beər/" },
      { id: "frog", word: "Frog", vietnamese: "Con ếch", image: "🐸", phonetic: "/frɒɡ/" },
    ]
  },
  {
    id: "fruits",
    title: "Yummy Fruits",
    vietnameseTitle: "Trái cây ngọt ngào",
    description: "Nhận biết các loại hoa quả rực rỡ sắc màu chứa nhiều vitamin bổ dưỡng.",
    icon: "Apple",
    color: "from-pink-400 to-rose-500",
    words: [
      { id: "strawberry", word: "Strawberry", vietnamese: "Quả dâu tây", image: "🍓", phonetic: "/ˈstrɔː.bər.i/" },
      { id: "orange", word: "Orange", vietnamese: "Quả cam", image: "🍊", phonetic: "/ˈɒr.ɪndʒ/" },
      { id: "grapes", word: "Grapes", vietnamese: "Quả nho", image: "🍇", phonetic: "/ɡreɪps/" },
      { id: "watermelon", word: "Watermelon", vietnamese: "Quả dưa hấu", image: "🍉", phonetic: "/ˈwɔː.təˌmel.ən/" },
      { id: "pineapple", word: "Pineapple", vietnamese: "Quả dứa", image: "🍍", phonetic: "/ˈpaɪn.æp.əl/" },
      { id: "cherry", word: "Cherry", vietnamese: "Quả anh đào", image: "🍒", phonetic: "/ˈtʃer.i/" },
    ]
  },
  {
    id: "colors",
    title: "Rainbow Colors",
    vietnameseTitle: "Sắc màu cầu vồng",
    description: "Khám phá thế giới sắc màu rực rỡ và lấp lánh xung quanh chúng ta.",
    icon: "Palette",
    color: "from-sky-400 to-indigo-500",
    words: [
      { id: "red", word: "Red", vietnamese: "Màu đỏ", image: "🔴", phonetic: "/red/" },
      { id: "blue", word: "Blue", vietnamese: "Màu xanh dương", image: "🔵", phonetic: "/bluː/" },
      { id: "green", word: "Green", vietnamese: "Màu xanh lá", image: "🟢", phonetic: "/ɡriːn/" },
      { id: "yellow", word: "Yellow", vietnamese: "Màu vàng", image: "🟡", phonetic: "/ˈjel.əʊ/" },
      { id: "pink", word: "Pink", vietnamese: "Màu hồng", image: "🌸", phonetic: "/pɪŋk/" },
      { id: "purple", word: "Purple", vietnamese: "Màu tím", image: "🟣", phonetic: "/ˈpɜː.pəl/" },
    ]
  }
];

export const STICKERS: Sticker[] = [
  { id: "st_kitten", name: "Cute Kitten", vietnameseName: "Mèo Con Dễ Thương", emoji: "🐱", color: "bg-orange-100", rarity: "Thường" },
  { id: "st_puppy", name: "Happy Puppy", vietnameseName: "Cún Con Vui Vẻ", emoji: "🐶", color: "bg-amber-100", rarity: "Thường" },
  { id: "st_owl", name: "Smart Owl", vietnameseName: "Cú Con Uyên Bác", emoji: "🦉", color: "bg-purple-100", rarity: "Hiếm" },
  { id: "st_unicorn", name: "Magic Unicorn", vietnameseName: "Kỳ Lân Nhiệm Màu", emoji: "🦄", color: "bg-pink-100", rarity: "Siêu Cấp" },
  { id: "st_dino", name: "Little Dino", vietnameseName: "Khủng Long Nhỏ", emoji: "🦖", color: "bg-emerald-100", rarity: "Hiếm" },
  { id: "st_rocket", name: "Space Rocket", vietnameseName: "Tên Lửa Vũ Trụ", emoji: "🚀", color: "bg-blue-100", rarity: "Hiếm" },
  { id: "st_star", name: "Super Star", vietnameseName: "Ngôi Sao Chiến Thắng", emoji: "⭐", color: "bg-yellow-100", rarity: "Siêu Cấp" },
  { id: "st_dolphin", name: "Friendly Dolphin", vietnameseName: "Cá Heo Thân Thiện", emoji: "🐬", color: "bg-cyan-100", rarity: "Thường" },
  { id: "st_panda", name: "Lazy Panda", vietnameseName: "Gấu Trúc Đáng Yêu", emoji: "🐼", color: "bg-stone-100", rarity: "Thường" },
  { id: "st_bee", name: "Busy Bee", vietnameseName: "Chú Ong Chăm Chỉ", emoji: "🐝", color: "bg-yellow-100", rarity: "Thường" },
  { id: "st_lion", name: "Little Lion", vietnameseName: "Sư Tử Dũng Cảm", emoji: "🦁", color: "bg-amber-200", rarity: "Hiếm" },
  { id: "st_fox", name: "Clever Fox", vietnameseName: "Cáo Nhỏ Thông Minh", emoji: "🦊", color: "bg-orange-200", rarity: "Hiếm" },
];
