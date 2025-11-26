// 棋子阵营
export enum Camp {
  RED = 'red',
  BLACK = 'black',
}

// 棋子类型
export enum PieceType {
  KING = 'king',         // 将/帅
  ADVISOR = 'advisor',   // 士/仕
  ELEPHANT = 'elephant', // 象/相
  HORSE = 'horse',       // 马
  ROOK = 'rook',         // 车
  CANNON = 'cannon',     // 炮
  PAWN = 'pawn',         // 兵/卒
}

// 棋子可见状态
export enum VisibilityState {
  HIDDEN = 'hidden',                 // 完全隐藏（背面）
  CAMP_REVEALED = 'camp_revealed',   // 阵营已知，类型未知
  FULLY_REVEALED = 'fully_revealed', // 完全揭开
}

// 位置类型（对应棋盘格子的标准棋子类型）
export enum PositionType {
  ROOK = 'rook',
  HORSE = 'horse',
  ELEPHANT = 'elephant',
  ADVISOR = 'advisor',
  KING = 'king',
  CANNON = 'cannon',
  PAWN = 'pawn',
  EMPTY = 'empty', // 空位置（无标准棋子对应）
}

// 位置接口
export interface Position {
  row: number;  // 0-9 (从上到下，黑方在上)
  col: number;  // 0-8 (从左到右)
}

// 棋子接口
export interface Piece {
  id: string;                       // 唯一标识
  type: PieceType;                  // 真实棋子类型
  camp: Camp;                       // 所属阵营
  visibility: VisibilityState;     // 可见状态
  position: Position;              // 当前位置
}

// 棋子名称映射
export const PIECE_NAMES: Record<PieceType, { red: string; black: string }> = {
  [PieceType.KING]: { red: '帅', black: '将' },
  [PieceType.ADVISOR]: { red: '仕', black: '士' },
  [PieceType.ELEPHANT]: { red: '相', black: '象' },
  [PieceType.HORSE]: { red: '马', black: '马' },
  [PieceType.ROOK]: { red: '车', black: '车' },
  [PieceType.CANNON]: { red: '炮', black: '炮' },
  [PieceType.PAWN]: { red: '兵', black: '卒' },
};
