import React from 'react';
import { Tile } from '../types';
import { ITEM_CONFIG } from '../constants';

interface Props {
  tile: Tile;
  isBlocked: boolean;
  isShuffling: boolean;
  onClick: (tile: Tile) => void;
  style?: React.CSSProperties;
  className?: string;
}

const TileComponent: React.FC<Props> = ({ tile, isBlocked, isShuffling, onClick, style, className }) => {
  const config = ITEM_CONFIG[tile.type];
  const Icon = config.icon;

  return (
    <div
      onClick={() => !isBlocked && !isShuffling && onClick(tile)}
      style={style}
      className={`
        absolute
        transition-all duration-300 ease-in-out
        w-12 h-12 md:w-14 md:h-14
        rounded-xl
        border-b-4 
        flex items-center justify-center
        shadow-sm
        ${isBlocked ? 'brightness-50 cursor-not-allowed bg-gray-300 border-gray-400' : 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0'}
        ${config.color}
        border-black/10
        ${isShuffling ? 'shuffle-out' : 'shuffle-in'}
        ${className || ''}
      `}
    >
      <Icon size={24} strokeWidth={2.5} />
      {/* 3D effect highlight */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
    </div>
  );
};

export default TileComponent;