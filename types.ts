import { LucideIcon } from "lucide-react";

export enum ItemType {
  BOOK = 'BOOK',
  PLANT = 'PLANT',
  SHIRT = 'SHIRT',
  CAMERA = 'CAMERA',
  GAMEPAD = 'GAMEPAD',
  COFFEE = 'COFFEE',
  HEADPHONES = 'HEADPHONES',
  CLOCK = 'CLOCK',
  GUITAR = 'GUITAR',
  PIZZA = 'PIZZA',
  KEY = 'KEY',
  GIFT = 'GIFT',
  LAMP = 'LAMP',
  UMBRELLA = 'UMBRELLA',
  // New Difficult Items
  BURGER = 'BURGER',
  ICECREAM = 'ICECREAM',
  DIAMOND = 'DIAMOND',
  STAR = 'STAR'
}

export interface Tile {
  id: string;
  type: ItemType;
  layer: number; // Z-index equivalent
  x: number; // Grid X position (0-6)
  y: number; // Grid Y position (0-6)
  isRemoved: boolean; // If true, it's in the box or cleared
  zIndex: number; // Calculated render order
}

export interface BoxCell {
  tile: Tile | null;
  index: number; // 0-8
}

export type Language = 'zh' | 'en';

export interface GameState {
  score: number;
  level: number;
  status: 'idle' | 'playing' | 'won' | 'lost';
}