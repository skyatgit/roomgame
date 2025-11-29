import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Tile, GameState, Language, ItemType } from './types';
import { TRANSLATIONS, GRID_SIZE, MAX_BOX_SIZE, MAX_SHUFFLES } from './constants';
import { generateLevel, isCovered, checkMatches, generateLayoutFromTypes } from './utils/gameLogic';
import TileComponent from './components/TileComponent';
import StorageBox from './components/StorageBox';
import { RefreshCw, Globe, Trophy, Shuffle } from 'lucide-react';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    level: 1,
    status: 'idle',
  });
  
  const [roomTiles, setRoomTiles] = useState<Tile[]>([]);
  const [boxItems, setBoxItems] = useState<Tile[]>([]); 
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const [shuffleLeft, setShuffleLeft] = useState<number>(MAX_SHUFFLES);
  const [isShuffling, setIsShuffling] = useState(false);
  
  const t = TRANSLATIONS[lang];

  // Initialize Game
  const startGame = useCallback((level = 1) => {
    const tiles = generateLevel(level);
    setRoomTiles(tiles);
    setBoxItems([]);
    setRemovingIds([]);
    setShuffleLeft(MAX_SHUFFLES); // Reset shuffle count
    setGameState(prev => ({ ...prev, level, status: 'playing' }));
    setIsShuffling(false);
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  // Handle Tile Click
  const handleTileClick = useCallback((tile: Tile) => {
    if (gameState.status !== 'playing') return;
    
    setBoxItems(currentBoxItems => {
        // Logic fix: Allow click if there is space OR if space will be freed up by removing items
        const effectiveCount = currentBoxItems.length - removingIds.length;
        if (effectiveCount >= MAX_BOX_SIZE) {
            return currentBoxItems;
        }

        // 1. Determine where to insert (Grouping logic)
        let insertIndex = currentBoxItems.length;
        for (let i = currentBoxItems.length - 1; i >= 0; i--) {
            if (currentBoxItems[i].type === tile.type) {
                insertIndex = i + 1;
                break;
            }
        }

        const newBoxItems = [...currentBoxItems];
        newBoxItems.splice(insertIndex, 0, { ...tile, isRemoved: false });

        // 2. Check for matches immediately on the new state
        const matchIds = checkMatches(newBoxItems);

        if (matchIds.length > 0) {
            // Add to removing list
            setRemovingIds(prev => [...prev, ...matchIds]);

            // Schedule removal
            setTimeout(() => {
                setBoxItems(curr => {
                   const nextItems = curr.filter(item => !matchIds.includes(item.id));
                   return nextItems;
                });
                setRemovingIds(prev => prev.filter(id => !matchIds.includes(id)));
                setGameState(prev => ({ ...prev, score: prev.score + matchIds.length * 10 }));
            }, 800);
        }

        return newBoxItems;
    });

    // Remove from room immediately
    setRoomTiles(prev => prev.map(t => 
      t.id === tile.id ? { ...t, isRemoved: true } : t
    ));

  }, [gameState.status, removingIds.length]); 

  // Shuffle Function - True Re-Layout with Animation
  const handleShuffle = () => {
    if (gameState.status !== 'playing') return;
    if (shuffleLeft <= 0) return;
    if (isShuffling) return;

    // 1. Start Animation (Out)
    setIsShuffling(true);

    // 2. Wait for animation to finish, then swap data
    setTimeout(() => {
      setRoomTiles(currentTiles => {
        // Filter out tiles that are NOT removed (still on board)
        const activeTiles = currentTiles.filter(t => !t.isRemoved);
        if (activeTiles.length === 0) return currentTiles;

        // Extract their types
        const types = activeTiles.map(t => t.type);

        // Shuffle the types array
        for (let i = types.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [types[i], types[j]] = [types[j], types[i]];
        }

        // Generate a COMPLETELY NEW LAYOUT
        const newActiveTiles = generateLayoutFromTypes(types);

        // Replace roomTiles with the new set.
        // Since IDs are regenerated, components will remount and play 'shuffle-in' animation
        return newActiveTiles;
      });

      setShuffleLeft(prev => prev - 1);
      
      // 3. Stop Shuffling state (triggers 'In' animation on new components implicitly via mount)
      setIsShuffling(false);
    }, 500); // Duration matches CSS animation
  };

  // Win/Loss Detection Effect
  useEffect(() => {
      if (gameState.status !== 'playing') return;

      const remainingInRoom = roomTiles.filter(t => !t.isRemoved).length;
      
      // Effective count for loss logic:
      const effectiveCount = boxItems.filter(t => !removingIds.includes(t.id)).length;

      // Win
      if (remainingInRoom === 0 && boxItems.length === 0) {
          setGameState(prev => ({ ...prev, status: 'won' }));
      }
      
      // Loss
      // Only lose if box is physically full and we are NOT in the process of clearing space
      if (boxItems.length >= MAX_BOX_SIZE && removingIds.length === 0) {
          setGameState(prev => ({ ...prev, status: 'lost' }));
      }

  }, [boxItems, roomTiles, removingIds, gameState.status]);


  const displayBoxTiles = useMemo(() => {
    const display = new Array(MAX_BOX_SIZE).fill(null);
    boxItems.forEach((item, i) => {
      if (i < MAX_BOX_SIZE) display[i] = item;
    });
    return display;
  }, [boxItems]);

  const visibleRoomTiles = useMemo(() => {
    const activeTiles = roomTiles.filter(t => !t.isRemoved);
    return activeTiles.map(tile => ({
      ...tile,
      isBlocked: isCovered(tile, activeTiles)
    }));
  }, [roomTiles]);

  // Calculate effective box fullness for blocking UI
  const isBoxFullEffective = (boxItems.length - removingIds.length) >= MAX_BOX_SIZE;

  const handleRestart = () => {
    setGameState(prev => ({ ...prev, score: 0 }));
    startGame(1);
  };

  const handleNextLevel = () => {
    startGame(gameState.level + 1);
  };

  const toggleLang = () => setLang(prev => prev === 'zh' ? 'en' : 'zh');

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 relative overflow-hidden font-sans select-none">
      {/* Header */}
      <header className="flex-none p-4 flex justify-between items-center bg-white shadow-sm z-50">
        <div className="flex items-center space-x-2">
           <div className="bg-blue-500 text-white p-2 rounded-lg shadow-blue-200 shadow-lg">
             <Trophy size={20} />
           </div>
           <div>
             <h1 className="font-bold text-slate-800 text-sm md:text-base leading-tight">{t.title}</h1>
             <p className="text-xs text-slate-500 font-medium">{t.level} {gameState.level} | {t.score}: {gameState.score}</p>
           </div>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={toggleLang}
            className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors text-slate-600"
          >
            <Globe size={18} />
          </button>
          <button 
            onClick={handleRestart}
            className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-grow relative flex flex-col items-center justify-center p-4">
        
        {/* Room Area (Top) */}
        <div 
          className="relative w-full max-w-md aspect-square bg-slate-200/50 rounded-2xl border-4 border-slate-300 shadow-inner mb-4 overflow-hidden"
        >
          {/* Decorative Grid Lines */}
          <div className="absolute inset-0 grid grid-cols-7 grid-rows-7 opacity-10 pointer-events-none">
             {Array.from({length: 49}).map((_, i) => <div key={i} className="border border-slate-400"></div>)}
          </div>

          {/* Tiles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-[350px] max-h-[350px]">
             <div className="relative w-full h-full">
                {visibleRoomTiles.map((tile) => {
                  const left = (tile.x / GRID_SIZE) * 100;
                  const top = (tile.y / GRID_SIZE) * 100;
                  
                  return (
                    <TileComponent
                      key={tile.id}
                      tile={tile}
                      // FIX: Use effective fullness check (subtracting removing items)
                      isBlocked={tile.isBlocked || isBoxFullEffective}
                      isShuffling={isShuffling}
                      onClick={handleTileClick}
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        zIndex: tile.layer * 10 + tile.zIndex,
                      }}
                      className={""}
                    />
                  );
                })}
             </div>
          </div>
        </div>

        {/* Tools Bar */}
        <div className="flex justify-center w-full max-w-2xl mb-2 gap-4">
           <button 
             onClick={handleShuffle}
             disabled={shuffleLeft <= 0 || isShuffling}
             className={`
               flex items-center gap-2 px-4 py-2 rounded-full font-bold shadow-lg transition-all
               ${shuffleLeft > 0 
                 ? 'bg-purple-500 hover:bg-purple-600 active:scale-95 text-white shadow-purple-200' 
                 : 'bg-gray-300 text-gray-500 cursor-not-allowed'}
             `}
           >
             <Shuffle size={18} className={isShuffling ? 'animate-spin' : ''} />
             <span>{t.shuffle} ({shuffleLeft})</span>
           </button>
        </div>

        {/* Storage Area (Bottom) */}
        <div className="flex-none mb-4 w-full px-2">
           <StorageBox boxTiles={displayBoxTiles} removingIds={removingIds} />
        </div>

        {/* Instructions */}
        {gameState.status === 'idle' && (
           <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
              <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-sm w-full animate-bounce-in">
                 <h2 className="text-2xl font-bold mb-4 text-blue-600">{t.title}</h2>
                 <p className="text-slate-600 mb-6">{t.rule}</p>
                 <button 
                   onClick={() => startGame(1)}
                   className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-300 transition-all transform hover:scale-105 active:scale-95"
                 >
                   {t.start}
                 </button>
              </div>
           </div>
        )}

        {/* Game Over / Won Modal */}
        {(gameState.status === 'lost' || gameState.status === 'won') && (
          <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
             <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-sm w-full">
                <div className="mb-4">
                  {gameState.status === 'won' ? (
                    <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                      <Trophy size={32} />
                    </div>
                  ) : (
                     <div className="mx-auto w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2">
                       <span className="text-3xl font-bold">!</span>
                     </div>
                  )}
                  <h2 className="text-2xl font-bold text-slate-800">
                    {gameState.status === 'won' ? t.gameWon : t.gameOver}
                  </h2>
                </div>
                
                <p className="text-slate-500 mb-6 font-medium">
                  {t.score}: <span className="text-slate-900 font-bold text-lg">{gameState.score}</span>
                </p>

                <div className="space-y-3">
                  {gameState.status === 'won' ? (
                     <button 
                     onClick={handleNextLevel}
                     className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg transition-all"
                   >
                     Next Level
                   </button>
                  ) : (
                    <button 
                    onClick={handleRestart}
                    className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg transition-all"
                  >
                    {t.playAgain}
                  </button>
                  )}
                </div>
             </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;