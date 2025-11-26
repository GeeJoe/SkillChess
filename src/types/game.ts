import { Camp, Piece, Position } from './chess';
import { BoardState } from './board';

// 游戏阶段
export enum GamePhase {
  NOT_STARTED = 'not_started',
  PLAYING = 'playing',
  GAME_OVER = 'game_over',
}

// 玩家操作类型
export enum ActionType {
  REVEAL_CAMP = 'reveal_camp',       // 揭开阵营
  REVEAL_TYPE = 'reveal_type',       // 揭开类型（完全揭开）
  MOVE = 'move',                     // 移动棋子
  CAPTURE = 'capture',               // 吃子
}

// 游戏操作记录
export interface GameAction {
  actionType: ActionType;
  camp: Camp;                        // 执行操作的阵营
  piece: Piece;                      // 操作的棋子
  from?: Position;                   // 起始位置（移动时）
  to?: Position;                     // 目标位置（移动时）
  capturedPiece?: Piece;             // 被吃的棋子
  timestamp: number;
}

// 选中状态
export interface Selection {
  piece: Piece | null;
  validMoves: Position[];
}

// 游戏状态
export interface GameState {
  phase: GamePhase;
  board: BoardState;
  currentTurn: Camp;                 // 当前回合
  selection: Selection;              // 当前选中
  history: GameAction[];             // 操作历史
  winner: Camp | null;               // 胜利者
  turnCount: number;                 // 回合数
  capturedPieces: {                  // 被吃的棋子
    red: Piece[];
    black: Piece[];
  };
}
