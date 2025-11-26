import { Piece, Position, PositionType } from './chess';

// 棋盘格子
export interface Cell {
  position: Position;
  positionType: PositionType;  // 该位置对应的标准棋子类型
  piece: Piece | null;         // 当前格子上的棋子
}

// 棋盘状态
export interface BoardState {
  cells: (Piece | null)[][];  // 10行9列，直接存储棋子或null
}
