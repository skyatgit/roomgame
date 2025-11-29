import { 
  Book, 
  Sprout, 
  Shirt, 
  Camera, 
  Gamepad2, 
  Coffee, 
  Headphones, 
  Clock,
  Guitar,
  Pizza,
  Key,
  Gift,
  Lamp,
  Umbrella,
  Sandwich, // Burger representation
  IceCream2, // Icecream
  Gem, // Diamond
  Star,
  LucideIcon 
} from "lucide-react";
import { ItemType, Language } from "./types";

export const GRID_SIZE = 7; // 7x7 grid for the room
export const TILE_SIZE = 48; // Base pixel size for calculation logic (visuals handle via CSS)
export const MAX_BOX_SIZE = 9; // 9 slots in a single row
export const MAX_SHUFFLES = 3; // Maximum number of shuffles allowed per game

export const ITEM_CONFIG: Record<ItemType, { icon: LucideIcon; color: string; label: string }> = {
  [ItemType.BOOK]: { icon: Book, color: 'bg-red-100 text-red-600', label: 'Book' },
  [ItemType.PLANT]: { icon: Sprout, color: 'bg-green-100 text-green-600', label: 'Plant' },
  [ItemType.SHIRT]: { icon: Shirt, color: 'bg-blue-100 text-blue-600', label: 'Shirt' },
  [ItemType.CAMERA]: { icon: Camera, color: 'bg-slate-200 text-slate-700', label: 'Camera' },
  [ItemType.GAMEPAD]: { icon: Gamepad2, color: 'bg-purple-100 text-purple-600', label: 'Game' },
  [ItemType.COFFEE]: { icon: Coffee, color: 'bg-amber-100 text-amber-700', label: 'Coffee' },
  [ItemType.HEADPHONES]: { icon: Headphones, color: 'bg-pink-100 text-pink-600', label: 'Music' },
  [ItemType.CLOCK]: { icon: Clock, color: 'bg-cyan-100 text-cyan-600', label: 'Time' },
  [ItemType.GUITAR]: { icon: Guitar, color: 'bg-orange-100 text-orange-700', label: 'Guitar' },
  [ItemType.PIZZA]: { icon: Pizza, color: 'bg-yellow-100 text-yellow-600', label: 'Pizza' },
  [ItemType.KEY]: { icon: Key, color: 'bg-zinc-200 text-zinc-600', label: 'Key' },
  [ItemType.GIFT]: { icon: Gift, color: 'bg-fuchsia-100 text-fuchsia-600', label: 'Gift' },
  [ItemType.LAMP]: { icon: Lamp, color: 'bg-yellow-50 text-yellow-500', label: 'Lamp' },
  [ItemType.UMBRELLA]: { icon: Umbrella, color: 'bg-indigo-100 text-indigo-600', label: 'Rain' },
  [ItemType.BURGER]: { icon: Sandwich, color: 'bg-orange-50 text-orange-600', label: 'Burger' },
  [ItemType.ICECREAM]: { icon: IceCream2, color: 'bg-rose-50 text-rose-500', label: 'IceCream' },
  [ItemType.DIAMOND]: { icon: Gem, color: 'bg-sky-100 text-sky-500', label: 'Gem' },
  [ItemType.STAR]: { icon: Star, color: 'bg-yellow-100 text-yellow-500', label: 'Star' },
};

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  zh: {
    title: "房间整理大师",
    score: "得分",
    level: "关卡",
    restart: "重新开始",
    gameOver: "游戏结束",
    gameWon: "房间整洁啦！",
    playAgain: "再玩一次",
    boxFull: "收纳箱满啦！",
    rule: "点击物品放入下方，三个相同物品自动消除，箱子满9格则失败。",
    start: "开始整理",
    shuffle: "重新整理"
  },
  en: {
    title: "Room Tidy Master",
    score: "Score",
    level: "Level",
    restart: "Reset",
    gameOver: "Game Over",
    gameWon: "Room Tidied!",
    playAgain: "Play Again",
    boxFull: "Box is Full!",
    rule: "Tap items. 3 matching items clear. Game over if box fills (9 slots).",
    start: "Start Tidy",
    shuffle: "Shuffle"
  }
};