import { useEffect, useState, useCallback, useRef } from 'react';

export type GameState = {
  board: number[][];
  currentPiece: {
    position: { x: number; y: number };
    blocks: { x: number; y: number }[];
    color: string;
    type?: number;
    rotation?: number;
  };
  nextPiece: {
    type: number;
    color: string;
  };
  stats: {
    score: number;
    level: number;
    lines: number;
  };
  status: 'PLAYING' | 'PAUSED' | 'GAME_OVER';
};

// Tetris shape maps replicating the exact C++ configurations
const SHAPES: Record<number, { x: number; y: number }[][]> = {
  0: [ // I
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }],
    [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }],
    [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }]
  ],
  1: [ // O
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }]
  ],
  2: [ // T
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 1 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 1 }]
  ],
  3: [ // S
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }]
  ],
  4: [ // Z
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }],
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }]
  ],
  5: [ // J
    [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }]
  ],
  6: [ // L
    [{ x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }]
  ]
};

const COLOR_MAP: Record<number, string> = {
  0: 'cyan',
  1: 'yellow',
  2: 'purple',
  3: 'green',
  4: 'red',
  5: 'blue',
  6: 'orange'
};

const getInitialOfflineState = (): GameState => {
  const randType1 = Math.floor(Math.random() * 7);
  const randType2 = Math.floor(Math.random() * 7);
  return {
    board: Array(20).fill(null).map(() => Array(10).fill(0)),
    currentPiece: {
      position: { x: 3, y: 0 },
      blocks: SHAPES[randType1][0],
      color: COLOR_MAP[randType1],
      type: randType1,
      rotation: 0
    },
    nextPiece: {
      type: randType2,
      color: COLOR_MAP[randType2]
    },
    stats: {
      score: 0,
      level: 1,
      lines: 0
    },
    status: 'PLAYING'
  };
};

const isValidLocalPosition = (
  board: number[][],
  blocks: { x: number; y: number }[],
  pos: { x: number; y: number }
) => {
  for (const b of blocks) {
    const x = pos.x + b.x;
    const y = pos.y + b.y;
    if (x < 0 || x >= 10 || y >= 20) return false;
    if (y >= 0 && board[y][x] !== 0) return false;
  }
  return true;
};

const lockLocalPiece = (prev: GameState): GameState => {
  const newBoard = prev.board.map(row => [...row]);
  const { position, blocks, color } = prev.currentPiece;
  
  // Find color index for cell value mapping
  const colorIndex = Object.keys(COLOR_MAP).find(
    key => COLOR_MAP[Number(key)] === color
  );
  const cellVal = colorIndex !== undefined ? Number(colorIndex) + 1 : 1;
  
  for (const b of blocks) {
    const x = position.x + b.x;
    const y = position.y + b.y;
    if (y >= 0 && y < 20 && x >= 0 && x < 10) {
      newBoard[y][x] = cellVal;
    }
  }
  
  let cleared = 0;
  const filteredBoard = newBoard.filter(row => {
    const isFull = row.every(cell => cell !== 0);
    if (isFull) cleared++;
    return !isFull;
  });
  
  while (filteredBoard.length < 20) {
    filteredBoard.unshift(Array(10).fill(0));
  }
  
  let lineScore = 0;
  if (cleared === 1) lineScore = 100;
  else if (cleared === 2) lineScore = 300;
  else if (cleared === 3) lineScore = 500;
  else if (cleared >= 4) lineScore = 800;
  
  const newLines = prev.stats.lines + cleared;
  const newScore = prev.stats.score + lineScore;
  const newLevel = Math.floor(newLines / 10) + 1;
  
  const nextType = prev.nextPiece.type;
  const randType = Math.floor(Math.random() * 7);
  
  const initialBlocks = SHAPES[nextType][0];
  const initialPos = { x: 3, y: 0 };
  
  const isGameOver = !isValidLocalPosition(filteredBoard, initialBlocks, initialPos);
  
  return {
    board: filteredBoard,
    currentPiece: {
      position: initialPos,
      blocks: initialBlocks,
      color: COLOR_MAP[nextType],
      type: nextType,
      rotation: 0
    },
    nextPiece: {
      type: randType,
      color: COLOR_MAP[randType]
    },
    stats: {
      score: newScore,
      level: newLevel,
      lines: newLines
    },
    status: isGameOver ? 'GAME_OVER' : 'PLAYING'
  };
};

export function useGameSocket(url: string) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [offlineState, setOfflineState] = useState<GameState | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const hasConnectedRef = useRef<boolean>(false);

  useEffect(() => {
    const ws = new WebSocket(url);
    socketRef.current = ws;

    const timeoutId = setTimeout(() => {
      // If we haven't successfully connected to WS within 1 second, fallback to offline
      if (!hasConnectedRef.current) {
        console.warn("Could not connect to C++ backend. Initializing browser-based Arcade Engine...");
        setIsOffline(true);
        setOfflineState(getInitialOfflineState());
      }
    }, 1000);

    ws.onopen = () => {
      console.log("🟢 Connected to high-performance C++ Arcade Server!");
      hasConnectedRef.current = true;
      setIsOffline(false);
      clearTimeout(timeoutId);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'GAME_STATE') {
          setGameState(data.payload);
        }
      } catch (err) {
        console.error("Failed to parse websocket message:", err);
      }
    };

    ws.onerror = () => {
      if (!hasConnectedRef.current) {
        console.warn("WebSocket connection error. Switching to Browser Arcade Engine...");
        setIsOffline(true);
        setOfflineState(prev => prev || getInitialOfflineState());
        clearTimeout(timeoutId);
      }
    };

    ws.onclose = () => {
      console.warn("🔴 Connection to C++ backend lost.");
      setIsOffline(true);
      setOfflineState(prev => prev || getInitialOfflineState());
    };

    return () => {
      clearTimeout(timeoutId);
      ws.close();
    };
  }, [url]);

  // Offline Engine ticker loop
  useEffect(() => {
    if (!isOffline || !offlineState || offlineState.status !== 'PLAYING') return;

    // Drop speed scales with level
    const intervalTime = Math.max(80, 1000 - (offlineState.stats.level - 1) * 90);
    const tick = setInterval(() => {
      setOfflineState(prev => {
        if (!prev || prev.status !== 'PLAYING') return prev;
        const piece = prev.currentPiece;
        const nextPos = { x: piece.position.x, y: piece.position.y + 1 };
        
        if (isValidLocalPosition(prev.board, piece.blocks, nextPos)) {
          return {
            ...prev,
            currentPiece: { ...piece, position: nextPos }
          };
        }
        return lockLocalPiece(prev);
      });
    }, intervalTime);

    return () => clearInterval(tick);
  }, [isOffline, offlineState?.stats.level, offlineState?.status]);

  const sendInput = useCallback((action: string) => {
    // 1️⃣ WebSocket Mode
    if (!isOffline && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'INPUT',
        payload: { action }
      }));
      return;
    }

    // 2️⃣ Standalone Browser Mode Fallback
    setOfflineState(prev => {
      if (!prev) return prev;

      if (action === 'PAUSE') {
        const nextStatus = prev.status === 'PLAYING' ? 'PAUSED' : 
                           prev.status === 'PAUSED' ? 'PLAYING' : prev.status;
        return { ...prev, status: nextStatus };
      }

      if (prev.status !== 'PLAYING') return prev;
      const piece = prev.currentPiece;

      switch (action) {
        case 'MOVE_LEFT': {
          const nextPos = { x: piece.position.x - 1, y: piece.position.y };
          if (isValidLocalPosition(prev.board, piece.blocks, nextPos)) {
            return { ...prev, currentPiece: { ...piece, position: nextPos } };
          }
          break;
        }
        case 'MOVE_RIGHT': {
          const nextPos = { x: piece.position.x + 1, y: piece.position.y };
          if (isValidLocalPosition(prev.board, piece.blocks, nextPos)) {
            return { ...prev, currentPiece: { ...piece, position: nextPos } };
          }
          break;
        }
        case 'SOFT_DROP': {
          const nextPos = { x: piece.position.x, y: piece.position.y + 1 };
          if (isValidLocalPosition(prev.board, piece.blocks, nextPos)) {
            return { ...prev, currentPiece: { ...piece, position: nextPos } };
          }
          return lockLocalPiece(prev);
        }
        case 'HARD_DROP': {
          let dropDist = 0;
          while (isValidLocalPosition(prev.board, piece.blocks, {
            x: piece.position.x,
            y: piece.position.y + dropDist + 1
          })) {
            dropDist++;
          }
          const droppedPieceState = {
            ...prev,
            currentPiece: {
              ...piece,
              position: { x: piece.position.x, y: piece.position.y + dropDist }
            }
          };
          return lockLocalPiece(droppedPieceState);
        }
        case 'ROTATE_CW': {
          if (piece.type === undefined || piece.rotation === undefined) return prev;
          const nextRot = (piece.rotation + 1) % 4;
          const nextBlocks = SHAPES[piece.type][nextRot];
          if (isValidLocalPosition(prev.board, nextBlocks, piece.position)) {
            return { ...prev, currentPiece: { ...piece, blocks: nextBlocks, rotation: nextRot } };
          }
          break;
        }
        case 'ROTATE_CCW': {
          if (piece.type === undefined || piece.rotation === undefined) return prev;
          const nextRot = (piece.rotation + 3) % 4;
          const nextBlocks = SHAPES[piece.type][nextRot];
          if (isValidLocalPosition(prev.board, nextBlocks, piece.position)) {
            return { ...prev, currentPiece: { ...piece, blocks: nextBlocks, rotation: nextRot } };
          }
          break;
        }
      }

      return prev;
    });
  }, [isOffline]);

  return { 
    gameState: isOffline ? offlineState : gameState, 
    sendInput,
    isOffline 
  };
}
