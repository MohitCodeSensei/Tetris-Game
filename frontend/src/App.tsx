import { useEffect } from 'react';
import { useGameSocket } from './hooks/useGameSocket';
import GameBoard from './components/GameBoard';
import SidePanel from './components/SidePanel';

function App() {
  const { gameState, sendInput, isOffline } = useGameSocket('ws://localhost:8080/ws');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState) return;

      // Handle actions only if playing or if it is the pause toggle
      const isPauseAction = e.key === 'p' || e.key === 'P';

      if (isPauseAction) {
        sendInput('PAUSE');
        return;
      }

      if (gameState.status !== 'PLAYING') return;

      switch (e.key) {
        case 'ArrowLeft': sendInput('MOVE_LEFT'); break;
        case 'ArrowRight': sendInput('MOVE_RIGHT'); break;
        case 'ArrowDown': sendInput('SOFT_DROP'); break;
        case 'ArrowUp': sendInput('ROTATE_CW'); break;
        case ' ': sendInput('HARD_DROP'); break;
        case 'z':
        case 'Z':
          sendInput('ROTATE_CCW');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, sendInput]);

  if (!gameState) {
    return (
      <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center text-white font-sans relative overflow-hidden">
        {/* Neon visual background glow rings */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="text-center z-10 flex flex-col items-center gap-6">
          <div className="relative animate-pulse">
            <h1 className="text-6xl font-black tracking-widest bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-600 bg-clip-text text-transparent filter drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              TETRIS
            </h1>
            <span className="absolute -top-3 -right-6 text-[10px] uppercase font-bold tracking-widest bg-gradient-to-r from-pink-500 to-rose-500 px-2 py-0.5 rounded-full border border-pink-400/30 shadow-[0_0_10px_rgba(244,63,94,0.4)]">
              PRO
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-sm font-semibold tracking-wider text-indigo-400">CONNECTING TO ARCADE SERVER</p>
            <p className="text-[10px] text-zinc-500 font-mono">ws://localhost:8080/ws</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center font-sans text-white relative overflow-hidden select-none">
      {/* Premium background styling - abstract neon gradients and fine grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.08),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.06),transparent_40%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] bg-indigo-500/5 rounded-full blur-[10rem] pointer-events-none -z-10" />

      {/* Modern Header Title Bar */}
      <div className="mb-6 flex flex-col items-center justify-center z-10">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-black tracking-widest bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent filter drop-shadow-[0_0_10px_rgba(99,102,241,0.3)]">
            NEON TETRIS
          </h1>
          <span className="text-[9px] font-bold tracking-widest bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md shadow-sm uppercase">
            v1.1
          </span>
          {isOffline ? (
            <span className="text-[9px] font-bold tracking-widest bg-amber-950/40 border border-amber-900/60 text-amber-400 px-2 py-0.5 rounded-md shadow-sm uppercase flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
              Browser Mode
            </span>
          ) : (
            <span className="text-[9px] font-bold tracking-widest bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 px-2 py-0.5 rounded-md shadow-sm uppercase flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
              Arcade Server
            </span>
          )}
        </div>
        <p className="text-[10px] tracking-[0.25em] text-zinc-500 font-semibold uppercase mt-1">S-Tier Retro Arcade System</p>
      </div>

      {/* Main Game Interface Layout */}
      <div className="flex items-start gap-8 z-10 p-6 bg-zinc-900/30 rounded-3xl border border-zinc-900/60 shadow-[0_0_50px_rgba(0,0,0,0.4)] backdrop-blur-md">
        <GameBoard gameState={gameState} />
        <SidePanel gameState={gameState} sendInput={sendInput} />
      </div>

      {/* Game Over Modal Screen */}
      {gameState.status === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-md flex items-center justify-center z-50 transition-all duration-300">
          <div className="p-8 bg-zinc-900/90 border border-red-500/30 rounded-3xl text-center shadow-[0_0_50px_rgba(239,68,68,0.3)] max-w-sm w-full mx-4 transform scale-100 transition-all">
            <div className="w-16 h-16 bg-red-950/50 border border-red-500/40 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <span className="text-3xl">👾</span>
            </div>
            
            <h2 className="text-5xl font-black tracking-widest bg-gradient-to-r from-red-400 via-rose-500 to-red-600 bg-clip-text text-transparent filter drop-shadow-[0_0_10px_rgba(239,68,68,0.4)] mb-2">
              GAME OVER
            </h2>
            <p className="text-zinc-500 text-xs uppercase tracking-widest mb-6">Excellent Effort, Player</p>
            
            <div className="bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80 mb-6 flex flex-col gap-3">
              <div className="flex justify-between items-center text-sm border-b border-zinc-900 pb-2">
                <span className="text-zinc-400">Score</span>
                <span className="text-xl font-bold text-white font-mono">{gameState.stats.score}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-zinc-900 pb-2">
                <span className="text-zinc-400">Level Reached</span>
                <span className="text-xl font-bold text-cyan-400 font-mono">{gameState.stats.level}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Lines Cleared</span>
                <span className="text-xl font-bold text-orange-400 font-mono">{gameState.stats.lines}</span>
              </div>
            </div>

            <button
              className="w-full py-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => window.location.reload()}
            >
              🚀 Insert Coin & Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
