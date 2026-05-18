import type { FC } from 'react';
import type { GameState } from '../hooks/useGameSocket';

interface GameBoardProps {
  gameState: GameState;
}

// Beautiful color definitions with glowing shadows, gloss borders, and arcade gradients
export const COLOR_CLASSES: Record<string, { bg: string; shadow: string; border: string; glow: string }> = {
  cyan: {
    bg: 'bg-gradient-to-br from-cyan-400 to-cyan-600',
    shadow: 'shadow-[0_0_15px_rgba(34,211,238,0.7)]',
    border: 'border-cyan-300',
    glow: 'rgba(34, 211, 238, 0.4)'
  },
  yellow: {
    bg: 'bg-gradient-to-br from-yellow-400 to-yellow-600',
    shadow: 'shadow-[0_0_15px_rgba(250,204,21,0.7)]',
    border: 'border-yellow-300',
    glow: 'rgba(250, 204, 21, 0.4)'
  },
  purple: {
    bg: 'bg-gradient-to-br from-purple-500 to-purple-700',
    shadow: 'shadow-[0_0_15px_rgba(168,85,247,0.7)]',
    border: 'border-purple-400',
    glow: 'rgba(168, 85, 247, 0.4)'
  },
  green: {
    bg: 'bg-gradient-to-br from-green-400 to-green-600',
    shadow: 'shadow-[0_0_15px_rgba(34,197,94,0.7)]',
    border: 'border-green-300',
    glow: 'rgba(34, 197, 94, 0.4)'
  },
  red: {
    bg: 'bg-gradient-to-br from-red-500 to-red-700',
    shadow: 'shadow-[0_0_15px_rgba(239,68,68,0.7)]',
    border: 'border-red-400',
    glow: 'rgba(239, 68, 68, 0.4)'
  },
  blue: {
    bg: 'bg-gradient-to-br from-blue-500 to-blue-700',
    shadow: 'shadow-[0_0_15px_rgba(59,130,246,0.7)]',
    border: 'border-blue-400',
    glow: 'rgba(59, 130, 246, 0.4)'
  },
  orange: {
    bg: 'bg-gradient-to-br from-orange-400 to-orange-600',
    shadow: 'shadow-[0_0_15px_rgba(249,115,22,0.7)]',
    border: 'border-orange-300',
    glow: 'rgba(249, 115, 22, 0.4)'
  }
};

export const CELL_COLOR_MAP: Record<number, string> = {
  1: 'cyan',
  2: 'yellow',
  3: 'purple',
  4: 'green',
  5: 'red',
  6: 'blue',
  7: 'orange'
};

const GameBoard: FC<GameBoardProps> = ({ gameState }) => {
  const { board, currentPiece, status } = gameState;

  // Create a virtual grid for rendering
  const renderGrid = board.map(row => [...row]);

  return (
    <div className="relative p-3 bg-zinc-900/90 rounded-2xl border border-zinc-700/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-md">
      {/* Decorative neon ambient background glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 -z-10 animate-pulse"></div>
      
      <div
        className="grid grid-cols-10 gap-[2px] bg-zinc-950/80 p-2 rounded-xl border border-zinc-800/80 relative overflow-hidden"
        style={{ width: '310px', height: '620px' }}
      >
        {/* Ambient Grid overlay lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:31px_31px] pointer-events-none" />

        {renderGrid.map((row, y) =>
          row.map((cell, x) => {
            const isCurrentPiece = currentPiece.blocks.some(
              b =>
                currentPiece.position.x + b.x === x &&
                currentPiece.position.y + b.y === y
            );

            let cellStyle = 'bg-zinc-900/30 border border-zinc-800/20';
            let styleObj = {};

            if (isCurrentPiece) {
              const colorInfo = COLOR_CLASSES[currentPiece.color] || COLOR_CLASSES.cyan;
              cellStyle = `${colorInfo.bg} border ${colorInfo.border}`;
              styleObj = {
                boxShadow: `inset 0 2px 3px rgba(255,255,255,0.4), 0 0 12px ${colorInfo.glow}`
              };
            } else if (cell !== 0) {
              const colorKey = CELL_COLOR_MAP[cell] || 'cyan';
              const colorInfo = COLOR_CLASSES[colorKey];
              cellStyle = `${colorInfo.bg} border ${colorInfo.border}`;
              styleObj = {
                boxShadow: `inset 0 1px 2px rgba(255,255,255,0.3), 0 0 8px ${colorInfo.glow}`
              };
            }

            return (
              <div
                key={`${x}-${y}`}
                className={`w-full h-full rounded-[3px] transition-all duration-75 relative ${cellStyle}`}
                style={styleObj}
              >
                {/* 3D Glass shine effect */}
                {(isCurrentPiece || cell !== 0) && (
                  <div className="absolute top-[1px] left-[1px] right-[1px] h-[35%] bg-gradient-to-b from-white/30 to-transparent rounded-t-[2px] pointer-events-none" />
                )}
              </div>
            );
          })
        )}

        {/* Pause Overlay */}
        {status === 'PAUSED' && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-10 transition-all duration-300">
            <div className="p-6 bg-zinc-900/90 border border-indigo-500/30 rounded-2xl text-center shadow-[0_0_30px_rgba(99,102,241,0.3)] max-w-[80%] transform scale-100 animate-bounce">
              <h2 className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                PAUSED
              </h2>
              <p className="text-xs text-zinc-400 mb-4 uppercase tracking-widest">
                Game is on hold
              </p>
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                  Press <kbd className="px-1.5 py-0.5 bg-zinc-800 text-zinc-200 rounded border border-zinc-600 text-xs">P</kbd> to resume
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameBoard;
