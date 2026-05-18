import type { FC } from 'react';
import type { GameState } from '../hooks/useGameSocket';
import { COLOR_CLASSES } from './GameBoard';

interface SidePanelProps {
  gameState: GameState;
  sendInput: (action: string) => void;
}

// Next Piece shape maps matching backend static shapes
const NEXT_PIECE_SHAPES: Record<number, { x: number; y: number }[]> = {
  0: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }], // I
  1: [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }], // O
  2: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 1 }], // T
  3: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 1 }], // S
  4: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }], // Z
  5: [{ x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }], // J
  6: [{ x: 2, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }]  // L
};

const SidePanel: FC<SidePanelProps> = ({ gameState, sendInput }) => {
  const { stats, nextPiece, status } = gameState;

  // Retrieve next piece shape blocks
  const nextBlocks = NEXT_PIECE_SHAPES[nextPiece.type] || [];

  return (
    <div className="flex flex-col gap-5 w-64 ml-2">
      {/* 🚀 Next Piece Panel */}
      <div className="p-4 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 text-white shadow-xl backdrop-blur-md relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        <h3 className="text-xs uppercase tracking-widest text-zinc-400 mb-3 font-semibold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          Next Piece
        </h3>
        
        {/* Actual Visual Preview Grid */}
        <div className="w-full flex items-center justify-center p-3 bg-zinc-950/80 rounded-xl border border-zinc-800/80 h-28 relative">
          <div className="grid grid-cols-4 grid-rows-4 gap-1 w-20 h-20 relative">
            {Array.from({ length: 16 }).map((_, index) => {
              const x = index % 4;
              const y = Math.floor(index / 4);
              const isBlock = nextBlocks.some(b => b.x === x && b.y === y);
              
              let cellStyle = 'bg-zinc-900/20 border border-zinc-850/10';
              let shadowStyle = {};

              if (isBlock) {
                const colorInfo = COLOR_CLASSES[nextPiece.color] || COLOR_CLASSES.cyan;
                cellStyle = `${colorInfo.bg} border ${colorInfo.border}`;
                shadowStyle = {
                  boxShadow: `inset 0 1px 1px rgba(255,255,255,0.4), 0 0 10px ${colorInfo.glow}`
                };
              }

              return (
                <div
                  key={index}
                  className={`w-full h-full rounded-[2px] relative transition-all duration-300 ${cellStyle}`}
                  style={shadowStyle}
                >
                  {isBlock && (
                    <div className="absolute top-[0.5px] left-[0.5px] right-[0.5px] h-[35%] bg-gradient-to-b from-white/30 to-transparent rounded-t-[1px] pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 📊 Score Panel */}
      <div className="p-4 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 text-white shadow-xl backdrop-blur-md relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        <h3 className="text-xs uppercase tracking-widest text-purple-400 mb-1 font-semibold">Score</h3>
        <p className="text-4xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(168,85,247,0.3)] select-none">
          {stats.score}
        </p>
      </div>

      {/* ⚡ Level & Lines Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Level Card */}
        <div className="p-4 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 text-white shadow-xl backdrop-blur-md relative group">
          <h3 className="text-xs uppercase tracking-widest text-cyan-400 mb-1 font-semibold">Level</h3>
          <p className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(34,211,238,0.3)]">
            {stats.level}
          </p>
        </div>
        {/* Lines Card */}
        <div className="p-4 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 text-white shadow-xl backdrop-blur-md relative group">
          <h3 className="text-xs uppercase tracking-widest text-orange-400 mb-1 font-semibold">Lines</h3>
          <p className="text-3xl font-black bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]">
            {stats.lines}
          </p>
        </div>
      </div>

      {/* 🛠️ Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => sendInput('PAUSE')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-widest border transition-all duration-300 shadow-md ${
            status === 'PAUSED'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-400 shadow-green-500/20'
              : 'bg-zinc-850 hover:bg-zinc-800 text-zinc-300 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          {status === 'PAUSED' ? '▶️ Resume' : '⏸️ Pause'}
        </button>
        <button
          onClick={() => window.location.reload()}
          className="py-3 px-4 bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-200 border border-red-900/50 hover:border-red-750/50 rounded-xl font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-md"
        >
          🔄 Restart
        </button>
      </div>

      {/* 🕹️ Controls Guide */}
      <div className="p-4 bg-zinc-900/40 rounded-2xl border border-zinc-800/50 text-white shadow-lg backdrop-blur-md">
        <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-3 font-semibold">Controls</h3>
        <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-[10px] text-zinc-400 font-mono">
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">←</kbd>
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">→</kbd>
            <span>Move</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">↑</kbd>
            <span>Rotate CW</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">↓</kbd>
            <span>Soft Drop</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">Z</kbd>
            <span>Rotate CCW</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2 mt-1">
            <kbd className="px-3 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">Space</kbd>
            <span>Hard Drop (Instant)</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-750 shadow-sm text-[9px]">P</kbd>
            <span>Pause / Resume</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidePanel;
