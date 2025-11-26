import { Position, PositionType, Camp } from '../types';
import { BOARD_CONFIG, PALACE, RIVER } from '../constants';
import { FIRST_ROW_POSITIONS, CANNON_COLS, PAWN_COLS } from '../constants/pieces';

/**
 * 根据棋盘位置获取对应的标准棋子类型
 * 用于确定隐藏棋子的移动规则
 */
export function getPositionType(position: Position): PositionType {
  const { row, col } = position;

  // 第一行和最后一行（车马象士将士象马车）
  if (row === 0 || row === 9) {
    return FIRST_ROW_POSITIONS[col];
  }

  // 第三行和第八行的炮位置
  if ((row === 2 || row === 7) && CANNON_COLS.includes(col)) {
    return PositionType.CANNON;
  }

  // 第四行和第七行的兵/卒位置
  if ((row === 3 || row === 6) && PAWN_COLS.includes(col)) {
    return PositionType.PAWN;
  }

  // 其他位置为空位，使用兵的移动规则作为默认
  return PositionType.EMPTY;
}

/**
 * 检查位置是否在棋盘范围内
 */
export function isValidPosition(position: Position): boolean {
  const { row, col } = position;
  return row >= 0 && row < BOARD_CONFIG.ROWS && col >= 0 && col < BOARD_CONFIG.COLS;
}

/**
 * 检查位置是否在九宫格内
 */
export function isInPalace(position: Position, camp: Camp): boolean {
  const { row, col } = position;
  const palace = camp === Camp.RED ? PALACE.RED : PALACE.BLACK;
  return (
    row >= palace.rowMin &&
    row <= palace.rowMax &&
    col >= palace.colMin &&
    col <= palace.colMax
  );
}

/**
 * 检查棋子是否已过河
 */
export function hasCrossedRiver(position: Position, camp: Camp): boolean {
  if (camp === Camp.RED) {
    // 红方过河意味着到达上半部分（row <= 4）
    return position.row <= RIVER.BLACK_SIDE_END;
  } else {
    // 黑方过河意味着到达下半部分（row >= 5）
    return position.row >= RIVER.RED_SIDE_START;
  }
}

/**
 * 检查两个位置是否相同
 */
export function isSamePosition(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

/**
 * 获取位置的字符串键
 */
export function positionToKey(position: Position): string {
  return `${position.row}-${position.col}`;
}

/**
 * 从字符串键解析位置
 */
export function keyToPosition(key: string): Position {
  const [row, col] = key.split('-').map(Number);
  return { row, col };
}

/**
 * 像素坐标转换为棋盘格子坐标
 */
export function pixelToCell(x: number, y: number): Position | null {
  const col = Math.round((x - BOARD_CONFIG.BOARD_PADDING) / BOARD_CONFIG.CELL_SIZE);
  const row = Math.round((y - BOARD_CONFIG.BOARD_PADDING) / BOARD_CONFIG.CELL_SIZE);

  if (isValidPosition({ row, col })) {
    return { row, col };
  }
  return null;
}

/**
 * 棋盘格子坐标转换为像素坐标（格子中心点）
 */
export function cellToPixel(position: Position): { x: number; y: number } {
  return {
    x: BOARD_CONFIG.BOARD_PADDING + position.col * BOARD_CONFIG.CELL_SIZE,
    y: BOARD_CONFIG.BOARD_PADDING + position.row * BOARD_CONFIG.CELL_SIZE,
  };
}

/**
 * 获取所有标准棋子位置（用于初始化）
 */
export function getAllPiecePositions(): Position[] {
  const positions: Position[] = [];

  // 第一行（row 0）和最后一行（row 9）
  for (let col = 0; col < 9; col++) {
    positions.push({ row: 0, col });
    positions.push({ row: 9, col });
  }

  // 炮位置
  positions.push({ row: 2, col: 1 });
  positions.push({ row: 2, col: 7 });
  positions.push({ row: 7, col: 1 });
  positions.push({ row: 7, col: 7 });

  // 兵/卒位置
  for (const col of PAWN_COLS) {
    positions.push({ row: 3, col });
    positions.push({ row: 6, col });
  }

  return positions;
}
