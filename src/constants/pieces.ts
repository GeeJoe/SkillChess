import { Camp, PieceType, PositionType } from '../types';

// 标准象棋每方棋子数量
export const PIECE_COUNT: Record<PieceType, number> = {
  [PieceType.KING]: 1,
  [PieceType.ADVISOR]: 2,
  [PieceType.ELEPHANT]: 2,
  [PieceType.HORSE]: 2,
  [PieceType.ROOK]: 2,
  [PieceType.CANNON]: 2,
  [PieceType.PAWN]: 5,
};

// 初始布局位置映射（用于确定隐藏棋子的移动规则）
// 第一行（row 0 黑方，row 9 红方）
export const FIRST_ROW_POSITIONS: PositionType[] = [
  PositionType.ROOK,     // col 0
  PositionType.HORSE,    // col 1
  PositionType.ELEPHANT, // col 2
  PositionType.ADVISOR,  // col 3
  PositionType.KING,     // col 4
  PositionType.ADVISOR,  // col 5
  PositionType.ELEPHANT, // col 6
  PositionType.HORSE,    // col 7
  PositionType.ROOK,     // col 8
];

// 炮位置（row 2 黑方，row 7 红方）
export const CANNON_COLS = [1, 7];

// 兵/卒位置（row 3 黑方，row 6 红方）
export const PAWN_COLS = [0, 2, 4, 6, 8];

// 将/帅的标准位置
export const KING_POSITIONS = {
  [Camp.RED]: { row: 9, col: 4 },
  [Camp.BLACK]: { row: 0, col: 4 },
};

// 所有需要放置棋子的位置（标准象棋布局）
export const STANDARD_PIECE_POSITIONS = {
  // 黑方
  BLACK: [
    // 第一行
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 0, col: 2 },
    { row: 0, col: 3 },
    { row: 0, col: 4 }, // 将
    { row: 0, col: 5 },
    { row: 0, col: 6 },
    { row: 0, col: 7 },
    { row: 0, col: 8 },
    // 炮
    { row: 2, col: 1 },
    { row: 2, col: 7 },
    // 卒
    { row: 3, col: 0 },
    { row: 3, col: 2 },
    { row: 3, col: 4 },
    { row: 3, col: 6 },
    { row: 3, col: 8 },
  ],
  // 红方
  RED: [
    // 第一行
    { row: 9, col: 0 },
    { row: 9, col: 1 },
    { row: 9, col: 2 },
    { row: 9, col: 3 },
    { row: 9, col: 4 }, // 帅
    { row: 9, col: 5 },
    { row: 9, col: 6 },
    { row: 9, col: 7 },
    { row: 9, col: 8 },
    // 炮
    { row: 7, col: 1 },
    { row: 7, col: 7 },
    // 兵
    { row: 6, col: 0 },
    { row: 6, col: 2 },
    { row: 6, col: 4 },
    { row: 6, col: 6 },
    { row: 6, col: 8 },
  ],
};
