import {
  Position,
  Piece,
  PieceType,
  PositionType,
  Camp,
  VisibilityState,
} from '../types';
import { BoardState } from '../types/board';
import {
  isValidPosition,
  isInPalace,
  hasCrossedRiver,
  getPositionType,
  isSamePosition,
} from '../utils/position';

export class MoveValidator {
  private board: BoardState;

  constructor(board: BoardState) {
    this.board = board;
  }

  updateBoard(board: BoardState): void {
    this.board = board;
  }

  /**
   * 获取指定位置的棋子
   */
  getPieceAt(position: Position): Piece | null {
    if (!isValidPosition(position)) return null;
    return this.board.cells[position.row][position.col];
  }

  /**
   * 获取棋子的所有有效移动位置
   */
  getValidMoves(piece: Piece): Position[] {
    const { position, visibility, type, camp } = piece;

    // 将/帅始终按真实规则移动
    if (type === PieceType.KING) {
      return this.getKingMoves(position, camp);
    }

    // 完全揭开的棋子按真实类型移动
    if (visibility === VisibilityState.FULLY_REVEALED) {
      return this.getMovesByPieceType(position, type, camp, true);
    }

    // 隐藏或半隐藏的棋子按位置类型移动
    const positionType = getPositionType(position);
    return this.getMovesByPositionType(position, positionType, camp);
  }

  /**
   * 检查移动是否有效
   */
  isValidMove(piece: Piece, to: Position): boolean {
    const validMoves = this.getValidMoves(piece);
    return validMoves.some((move) => isSamePosition(move, to));
  }

  /**
   * 按位置类型获取移动（隐藏棋子使用）
   */
  private getMovesByPositionType(
    position: Position,
    positionType: PositionType,
    camp: Camp
  ): Position[] {
    switch (positionType) {
      case PositionType.ROOK:
        return this.getRookMoves(position, camp);
      case PositionType.HORSE:
        return this.getHorseMoves(position, camp);
      case PositionType.ELEPHANT:
        // 隐藏状态的象可以过河
        return this.getElephantMoves(position, camp, true);
      case PositionType.ADVISOR:
        // 隐藏状态的士可以过河
        return this.getAdvisorMoves(position, camp, true);
      case PositionType.CANNON:
        return this.getCannonMoves(position, camp);
      case PositionType.PAWN:
        return this.getPawnMoves(position, camp);
      case PositionType.KING:
        return this.getKingMoves(position, camp);
      case PositionType.EMPTY:
        // 空位置使用兵的规则
        return this.getPawnMoves(position, camp);
      default:
        return [];
    }
  }

  /**
   * 按棋子类型获取移动（已揭开棋子使用）
   */
  private getMovesByPieceType(
    position: Position,
    pieceType: PieceType,
    camp: Camp,
    canCrossRiver: boolean
  ): Position[] {
    switch (pieceType) {
      case PieceType.ROOK:
        return this.getRookMoves(position, camp);
      case PieceType.HORSE:
        return this.getHorseMoves(position, camp);
      case PieceType.ELEPHANT:
        return this.getElephantMoves(position, camp, canCrossRiver);
      case PieceType.ADVISOR:
        return this.getAdvisorMoves(position, camp, canCrossRiver);
      case PieceType.CANNON:
        return this.getCannonMoves(position, camp);
      case PieceType.PAWN:
        return this.getPawnMoves(position, camp);
      case PieceType.KING:
        return this.getKingMoves(position, camp);
      default:
        return [];
    }
  }

  /**
   * 车的移动规则：直线移动，不能越子
   */
  private getRookMoves(position: Position, camp: Camp): Position[] {
    const moves: Position[] = [];
    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    for (const [dr, dc] of directions) {
      let r = position.row + dr;
      let c = position.col + dc;

      while (isValidPosition({ row: r, col: c })) {
        const targetPiece = this.getPieceAt({ row: r, col: c });
        if (targetPiece) {
          // 可以吃对方棋子或完全隐藏的棋子
          if (this.canCapture(camp, targetPiece)) {
            moves.push({ row: r, col: c });
          }
          break;
        }
        moves.push({ row: r, col: c });
        r += dr;
        c += dc;
      }
    }

    return moves;
  }

  /**
   * 马的移动规则：日字型移动，考虑蹩马腿
   */
  private getHorseMoves(position: Position, camp: Camp): Position[] {
    const moves: Position[] = [];
    const jumps = [
      { leg: [-1, 0], end: [-2, -1] },
      { leg: [-1, 0], end: [-2, 1] },
      { leg: [1, 0], end: [2, -1] },
      { leg: [1, 0], end: [2, 1] },
      { leg: [0, -1], end: [-1, -2] },
      { leg: [0, -1], end: [1, -2] },
      { leg: [0, 1], end: [-1, 2] },
      { leg: [0, 1], end: [1, 2] },
    ];

    for (const { leg, end } of jumps) {
      const legPos = {
        row: position.row + leg[0],
        col: position.col + leg[1],
      };
      const endPos = {
        row: position.row + end[0],
        col: position.col + end[1],
      };

      // 检查马腿是否被堵
      if (this.getPieceAt(legPos)) continue;

      if (isValidPosition(endPos)) {
        const targetPiece = this.getPieceAt(endPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(endPos);
        }
      }
    }

    return moves;
  }

  /**
   * 象的移动规则：田字型移动，考虑塞象眼
   */
  private getElephantMoves(
    position: Position,
    camp: Camp,
    canCrossRiver: boolean
  ): Position[] {
    const moves: Position[] = [];
    const jumps = [
      { eye: [-1, -1], end: [-2, -2] },
      { eye: [-1, 1], end: [-2, 2] },
      { eye: [1, -1], end: [2, -2] },
      { eye: [1, 1], end: [2, 2] },
    ];

    for (const { eye, end } of jumps) {
      const eyePos = {
        row: position.row + eye[0],
        col: position.col + eye[1],
      };
      const endPos = {
        row: position.row + end[0],
        col: position.col + end[1],
      };

      // 检查象眼是否被堵
      if (this.getPieceAt(eyePos)) continue;

      if (isValidPosition(endPos)) {
        // 如果不能过河，检查是否越界
        if (!canCrossRiver) {
          const crossedRiver = hasCrossedRiver(endPos, camp);
          // 如果目标位置过河了，且当前位置没过河，则不能移动
          if (crossedRiver && !hasCrossedRiver(position, camp)) {
            continue;
          }
        }

        const targetPiece = this.getPieceAt(endPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(endPos);
        }
      }
    }

    return moves;
  }

  /**
   * 士的移动规则：斜线移动一格
   */
  private getAdvisorMoves(
    position: Position,
    camp: Camp,
    canCrossRiver: boolean
  ): Position[] {
    const moves: Position[] = [];
    const directions = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];

    for (const [dr, dc] of directions) {
      const endPos = {
        row: position.row + dr,
        col: position.col + dc,
      };

      if (isValidPosition(endPos)) {
        // 如果不能过河，必须在九宫格内
        if (!canCrossRiver && !isInPalace(endPos, camp)) {
          continue;
        }

        const targetPiece = this.getPieceAt(endPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(endPos);
        }
      }
    }

    return moves;
  }

  /**
   * 炮的移动规则：直线移动，吃子需要跳过一个棋子
   */
  private getCannonMoves(position: Position, camp: Camp): Position[] {
    const moves: Position[] = [];
    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    for (const [dr, dc] of directions) {
      let r = position.row + dr;
      let c = position.col + dc;
      let jumped = false;

      while (isValidPosition({ row: r, col: c })) {
        const targetPiece = this.getPieceAt({ row: r, col: c });

        if (!jumped) {
          if (targetPiece) {
            jumped = true; // 找到炮架
          } else {
            moves.push({ row: r, col: c }); // 可以移动
          }
        } else {
          if (targetPiece) {
            // 可以吃对方棋子或完全隐藏的棋子
            if (this.canCapture(camp, targetPiece)) {
              moves.push({ row: r, col: c });
            }
            break;
          }
        }

        r += dr;
        c += dc;
      }
    }

    return moves;
  }

  /**
   * 兵/卒的移动规则：前进一步，过河后可左右移动
   */
  private getPawnMoves(position: Position, camp: Camp): Position[] {
    const moves: Position[] = [];
    const forward = camp === Camp.RED ? -1 : 1;
    const crossedRiver = hasCrossedRiver(position, camp);

    // 前进
    const forwardPos = { row: position.row + forward, col: position.col };
    if (isValidPosition(forwardPos)) {
      const targetPiece = this.getPieceAt(forwardPos);
      if (!targetPiece || this.canCapture(camp, targetPiece)) {
        moves.push(forwardPos);
      }
    }

    // 过河后可左右移动
    if (crossedRiver) {
      const leftPos = { row: position.row, col: position.col - 1 };
      const rightPos = { row: position.row, col: position.col + 1 };

      if (isValidPosition(leftPos)) {
        const targetPiece = this.getPieceAt(leftPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(leftPos);
        }
      }
      if (isValidPosition(rightPos)) {
        const targetPiece = this.getPieceAt(rightPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(rightPos);
        }
      }
    }

    return moves;
  }

  /**
   * 将/帅的移动规则：九宫格内上下左右移动一格
   */
  private getKingMoves(position: Position, camp: Camp): Position[] {
    const moves: Position[] = [];
    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    for (const [dr, dc] of directions) {
      const endPos = {
        row: position.row + dr,
        col: position.col + dc,
      };

      if (isValidPosition(endPos) && isInPalace(endPos, camp)) {
        const targetPiece = this.getPieceAt(endPos);
        if (!targetPiece || this.canCapture(camp, targetPiece)) {
          moves.push(endPos);
        }
      }
    }

    return moves;
  }

  /**
   * 检查是否可以吃掉目标棋子
   * 在阵营混乱揭棋中：
   * - 完全隐藏的棋子可以被任何人吃
   * - 已知阵营的棋子只能被对方吃
   */
  private canCapture(attackerCamp: Camp, target: Piece): boolean {
    // 完全隐藏的棋子可以被吃（揭开后判断归属）
    if (target.visibility === VisibilityState.HIDDEN) {
      return true;
    }

    // 已知阵营的棋子，只能吃对方的
    return target.camp !== attackerCamp;
  }
}
