import React from 'react';
import { Tile } from '../types';
import { ITEM_CONFIG, MAX_BOX_SIZE } from '../constants';

interface Props {
  boxTiles: (Tile | null)[];
  removingIds: string[]; // Changed from indices to IDs for stability during updates
}

const StorageBox: React.FC<Props> = ({ boxTiles, removingIds }) => {
  return (
    <div className="relative bg-[#8B5E3C] p-2 md:p-3 rounded-xl shadow-xl border-4 border-[#6d482d] w-full max-w-2xl mx-auto">
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#6d482d] text-[#e8d5c4] text-xs font-bold px-3 py-1 rounded-full shadow-md z-10 whitespace-nowrap">
        STORAGE ({boxTiles.filter(t => t !== null).length}/{MAX_BOX_SIZE})
      </div>
      
      {/* Container for slots - flex row layout */}
      <div className="flex justify-center items-center gap-1 md:gap-2 min-h-[50px] md:min-h-[64px]">
        {/* Render the fixed slots structure */}
        {Array.from({ length: MAX_BOX_SIZE }).map((_, index) => {
          const tile = boxTiles[index];
          // Check by ID instead of index
          const isRemoving = tile ? removingIds.includes(tile.id) : false;
          
          return (
            <div 
              key={`box-slot-${index}`} 
              className="flex-1 aspect-square max-w-[11.11%] bg-[#e8d5c4] rounded-md md:rounded-lg shadow-inner flex items-center justify-center relative overflow-visible"
            >
              {tile && (
                <div 
                  className={`
                    w-full h-full p-1
                    flex items-center justify-center rounded-md md:rounded-lg
                    ${ITEM_CONFIG[tile.type].color}
                    ${isRemoving ? 'animate-flash-eliminate' : 'animate-in zoom-in duration-200'}
                  `}
                >
                   {React.createElement(ITEM_CONFIG[tile.type].icon, { 
                     className: "w-full h-full max-w-[24px] max-h-[24px] md:max-w-[32px] md:max-h-[32px]" 
                   })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StorageBox;