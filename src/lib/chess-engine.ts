/**
 * Chess AI Engine using Minimax with Alpha-Beta Pruning.
 * Works with chess.js for game state management.
 */

import { Chess, Square, Move } from "chess.js";

// Piece values
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables for positional evaluation
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 25, 25, 10,  5,  5,
  0,  0,  0, 20, 20,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-20,-20, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0,
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50,
];

const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20,
];

const ROOK_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  5,  5,  0,  0,  0,
];

const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
  0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20,
];

const KING_MID_TABLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20,
];

const KING_END_TABLE = [
  -50,-40,-30,-20,-20,-30,-40,-50,
  -30,-20,-10,  0,  0,-10,-20,-30,
  -30,-10, 20, 30, 30, 20,-10,-30,
  -30,-10, 30, 40, 40, 30,-10,-30,
  -30,-10, 30, 40, 40, 30,-10,-30,
  -30,-10, 20, 30, 30, 20,-10,-30,
  -30,-30,  0,  0,  0,  0,-30,-30,
  -50,-30,-30,-30,-30,-30,-30,-50,
];

const PIECE_SQUARE_TABLES: Record<string, number[]> = {
  p: PAWN_TABLE,
  n: KNIGHT_TABLE,
  b: BISHOP_TABLE,
  r: ROOK_TABLE,
  q: QUEEN_TABLE,
  k: KING_MID_TABLE,
};

function getIndex(square: Square): number {
  const files = "abcdefgh";
  const col = files.indexOf(square[0]);
  const row = parseInt(square[1]) - 1;
  return row * 8 + col;
}

function evaluateBoard(chess: Chess): number {
  const board = chess.board();
  let score = 0;
  let totalMaterial = 0;

  // Count material to determine game phase
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type !== "k") {
        totalMaterial += PIECE_VALUES[piece.type] || 0;
      }
    }
  }

  const isEndgame = totalMaterial < 2600;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;

      const square = ("abcdefgh"[col] + (row + 1)) as Square;
      const idx = getIndex(square);

      // Material value
      const value = PIECE_VALUES[piece.type] || 0;

      // Positional value
      let positionValue = 0;
      if (piece.type === "k") {
        positionValue = isEndgame ? KING_END_TABLE[idx] : KING_MID_TABLE[idx];
      } else {
        const table = PIECE_SQUARE_TABLES[piece.type];
        if (table) {
          // For white pieces, use the table as-is (white starts at bottom = high indices)
          // We need to mirror for white
          const whiteIdx = piece.color === "w" ? (7 - row) * 8 + col : row * 8 + col;
          positionValue = piece.color === "w" ? table[63 - idx] : table[idx];
        }
      }

      if (piece.color === "w") {
        score += value + positionValue;
      } else {
        score -= value + positionValue;
      }
    }
  }

  // Mobility bonus
  try {
    const moves = chess.moves();
    const whiteMobility = chess.turn() === "w" ? moves.length : chess.moves().filter(() => {
      const temp = new Chess(chess.fen());
      return temp.moves().length;
    }).length;
  } catch {
    // ignore
  }

  return chess.turn() === "w" ? score : -score;
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves();

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const eval_ = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, eval_);
      alpha = Math.max(alpha, eval_);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const eval_ = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, eval_);
      beta = Math.min(beta, eval_);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export interface CoachConfig {
  depth: number;
  randomness: number;
  aggression: number;
  playerColor: "w" | "b";
}

export interface AIMoveResult {
  move: string;
  evaluation: number;
  thinking: string;
}

export function getAIMove(
  fen: string,
  config: CoachConfig,
): AIMoveResult {
  const chess = new Chess(fen);
  const moves = chess.moves();

  if (moves.length === 0) {
    return { move: "", evaluation: 0, thinking: "No moves available" };
  }

  // Random move selection for lower skill levels
  if (config.randomness > 0 && Math.random() < config.randomness) {
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    return {
      move: randomMove,
      evaluation: 0,
      thinking: "Hmm, let me think... I'll try this move!",
    };
  }

  // Evaluate all moves
  const moveEvals: { move: string; eval: number }[] = [];

  for (const move of moves) {
    chess.move(move);
    const isMaximizing = chess.turn() === config.playerColor;
    // Negate if we're playing as black (engine evaluates from white's perspective)
    let eval_ = minimax(chess, config.depth - 1, -Infinity, Infinity, !isMaximizing);
    if (config.playerColor === "b") {
      eval_ = -eval_;
    }
    chess.undo();
    moveEvals.push({ move, eval: eval_ });
  }

  // Sort by evaluation
  moveEvals.sort((a, b) => b.eval - a.eval);

  // Aggression bonus: prefer moves that capture or give check
  const aggressionMoves = moveEvals.map((me) => {
    let bonus = 0;
    const tempChess = new Chess(fen);
    tempChess.move(me.move);

    // Check bonus
    if (tempChess.isCheck()) {
      bonus += 50 * config.aggression;
    }

    // Capture bonus
    if (me.move.includes("x")) {
      const captured = me.move.split("x")[1];
      const pieceValue = PIECE_VALUES[captured?.toLowerCase()] || 0;
      bonus += pieceValue * config.aggression * 0.5;
    }

    return { ...me, eval: me.eval + bonus };
  });

  aggressionMoves.sort((a, b) => b.eval - a.eval);

  // Sometimes pick a slightly sub-optimal move based on randomness
  let selectedMove: string;
  if (config.randomness > 0.1 && Math.random() < config.randomness * 0.5 && aggressionMoves.length > 1) {
    // Pick from top 3 moves with some randomness
    const topMoves = aggressionMoves.slice(0, Math.min(3, aggressionMoves.length));
    selectedMove = topMoves[Math.floor(Math.random() * topMoves.length)].move;
  } else {
    selectedMove = aggressionMoves[0].move;
  }

  const evaluation = aggressionMoves.find((m) => m.move === selectedMove)?.eval || 0;

  // Generate thinking message
  const thinking = generateThinkingMessage(evaluation, config.depth);

  return {
    move: selectedMove,
    evaluation,
    thinking,
  };
}

function generateThinkingMessage(eval_: number, depth: number): string {
  const messages = [
    { range: [0, 30], phrases: [
      "This position looks about equal.",
      "Let me find the best move here...",
      "I see a few good options.",
      "Interesting position, let me calculate.",
    ]},
    { range: [30, 100], phrases: [
      "I have a slight advantage here.",
      "Let me press my advantage.",
      "This looks promising for me.",
      "I think I'm a bit better in this position.",
    ]},
    { range: [100, 300], phrases: [
      "I have a good advantage!",
      "This position favors me.",
      "Let me convert my advantage.",
      "I'm seeing some good tactical ideas.",
    ]},
    { range: [300, 900], phrases: [
      "I have a winning position!",
      "Excellent! I'm winning material.",
      "This looks very good for me.",
      "I think I've gained a decisive advantage.",
    ]},
    { range: [-30, 0], phrases: [
      "This position is slightly uncomfortable.",
      "I need to be careful here.",
      "Let me find the best defense.",
      "Hmm, I need to think about this one.",
    ]},
    { range: [-100, -30], phrases: [
      "You have the advantage, but I'll fight!",
      "I need to defend carefully.",
      "This is a tricky position for me.",
      "Let me look for counterplay.",
    ]},
    { range: [-Infinity, -100], phrases: [
      "Great move! You're doing well.",
      "I'm in trouble here.",
      "Well played, let me try to defend.",
      "You've got a strong position!",
    ]},
  ];

  for (const msg of messages) {
    if (eval_ >= msg.range[0] && eval_ < msg.range[1]) {
      return msg.phrases[Math.floor(Math.random() * msg.phrases.length)];
    }
  }

  return "Let me think about this position...";
}
