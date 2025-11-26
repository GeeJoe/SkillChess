import {
  Camp,
  Piece,
  PieceType,
  Position,
  VisibilityState,
  GameState,
  GamePhase,
  GameAction,
  ActionType,
} from '../types';
import { BoardState } from '../types/board';
import { BOARD_CONFIG } from '../constants';
import { PIECE_COUNT, KING_POSITIONS } from '../constants/pieces';
import { MoveValidator } from './MoveValidator';
import { shuffle, generateId } from '../utils/shuffle';
import { getAllPiecePositions, isSamePosition } from '../utils/position';

export class Game {
  private state: GameState;
  private moveValidator: MoveValidator;

  constructor() {
    this.state = this.createInitialState();
    this.moveValidator = new MoveValidator(this.state.board);
  }

  /**
   * 创建初始游戏状态
   */
  private createInitialState(): GameState {
    const board = this.createEmptyBoard();
    return {
      phase: GamePhase.NOT_STARTED,
      board,
      currentTurn: Camp.RED,
      selection: {
        piece: null,
        validMoves: [],
      },
      history: [],
      winner: null,
      turnCount: 0,
      capturedPieces: {
        red: [],
        black: [],
      },
    };
  }

  /**
   * 创建空棋盘
   */
  private createEmptyBoard(): BoardState {
    const cells: (Piece | null)[][] = [];
    for (let row = 0; row < BOARD_CONFIG.ROWS; row++) {
      cells[row] = [];
      for (let col = 0; col < BOARD_CONFIG.COLS; col++) {
        cells[row][col] = null;
      }
    }
    return { cells };
  }

  /**
   * 初始化游戏（阵营混乱揭棋模式）
   */
  initialize(): void {
    this.state = this.createInitialState();
    this.shufflePieces();
    this.state.phase = GamePhase.PLAYING;
    this.moveValidator.updateBoard(this.state.board);
  }

  /**
   * 随机分配棋子（阵营混乱揭棋）
   */
  private shufflePieces(): void {
    // 1. 创建所有非将帅棋子
    const allPieces: Omit<Piece, 'position'>[] = [];

    // 为每个阵营创建棋子
    for (const camp of [Camp.RED, Camp.BLACK]) {
      for (const [typeStr, count] of Object.entries(PIECE_COUNT)) {
        const type = typeStr as PieceType;
        if (type === PieceType.KING) continue; // 跳过将帅

        for (let i = 0; i < count; i++) {
          allPieces.push({
            id: generateId(),
            type,
            camp,
            visibility: VisibilityState.HIDDEN,
          });
        }
      }
    }

    // 2. 洗牌
    const shuffledPieces = shuffle(allPieces);

    // 3. 获取所有可放置位置（排除将/帅位置）
    const allPositions = getAllPiecePositions();
    const availablePositions = allPositions.filter(
      (pos) =>
        !isSamePosition(pos, KING_POSITIONS[Camp.RED]) &&
        !isSamePosition(pos, KING_POSITIONS[Camp.BLACK])
    );

    // 洗牌位置
    const shuffledPositions = shuffle(availablePositions);

    // 4. 分配棋子到位置
    shuffledPieces.forEach((pieceData, index) => {
      const position = shuffledPositions[index];
      const piece: Piece = {
        ...pieceData,
        position,
      };
      this.state.board.cells[position.row][position.col] = piece;
    });

    // 5. 放置将/帅（正面朝上）
    this.placeKing(Camp.RED);
    this.placeKing(Camp.BLACK);
  }

  /**
   * 放置将/帅
   */
  private placeKing(camp: Camp): void {
    const position = KING_POSITIONS[camp];
    const king: Piece = {
      id: generateId(),
      type: PieceType.KING,
      camp,
      visibility: VisibilityState.FULLY_REVEALED,
      position,
    };
    this.state.board.cells[position.row][position.col] = king;
  }

  /**
   * 获取当前游戏状态
   */
  getState(): GameState {
    return this.state;
  }

  /**
   * 获取指定位置的棋子
   */
  getPieceAt(position: Position): Piece | null {
    return this.state.board.cells[position.row][position.col];
  }

  /**
   * 揭开阵营（第一次揭棋）
   */
  revealCamp(position: Position): GameAction | null {
    const piece = this.getPieceAt(position);

    // 验证
    if (!piece) return null;
    if (piece.visibility !== VisibilityState.HIDDEN) return null;
    if (piece.type === PieceType.KING) return null;

    // 执行揭棋
    piece.visibility = VisibilityState.CAMP_REVEALED;

    // 记录操作
    const action: GameAction = {
      actionType: ActionType.REVEAL_CAMP,
      camp: this.state.currentTurn,
      piece: { ...piece },
      timestamp: Date.now(),
    };

    this.recordAction(action);
    this.switchTurn();

    return action;
  }

  /**
   * 揭开类型（第二次揭棋，完全揭开）
   */
  revealType(position: Position): GameAction | null {
    const piece = this.getPieceAt(position);

    // 验证
    if (!piece) return null;
    if (piece.visibility !== VisibilityState.CAMP_REVEALED) return null;
    // 只有该棋子所属阵营的玩家可以完全揭开
    if (piece.camp !== this.state.currentTurn) return null;

    // 执行揭棋
    piece.visibility = VisibilityState.FULLY_REVEALED;

    // 记录操作
    const action: GameAction = {
      actionType: ActionType.REVEAL_TYPE,
      camp: this.state.currentTurn,
      piece: { ...piece },
      timestamp: Date.now(),
    };

    this.recordAction(action);
    this.switchTurn();

    return action;
  }

  /**
   * 移动棋子
   */
  movePiece(from: Position, to: Position): GameAction | null {
    const piece = this.getPieceAt(from);

    // 验证
    if (!piece) return null;

    // 检查是否可以移动此棋子
    if (!this.canMovePiece(piece)) return null;

    // 检查移动是否有效
    if (!this.moveValidator.isValidMove(piece, to)) return null;

    const targetPiece = this.getPieceAt(to);
    let capturedPiece: Piece | undefined;

    // 处理吃子
    if (targetPiece) {
      // 如果目标是隐藏棋子，先揭开它
      if (targetPiece.visibility === VisibilityState.HIDDEN) {
        targetPiece.visibility = VisibilityState.CAMP_REVEALED;
      }

      // 不能吃自己的棋子
      if (targetPiece.camp === piece.camp) {
        return null;
      }

      capturedPiece = { ...targetPiece };

      // 添加到被吃棋子列表
      if (targetPiece.camp === Camp.RED) {
        this.state.capturedPieces.red.push(capturedPiece);
      } else {
        this.state.capturedPieces.black.push(capturedPiece);
      }

      // 检查是否吃掉将/帅
      if (targetPiece.type === PieceType.KING) {
        this.state.winner = piece.camp;
        this.state.phase = GamePhase.GAME_OVER;
      }
    }

    // 执行移动
    this.state.board.cells[from.row][from.col] = null;
    piece.position = to;
    this.state.board.cells[to.row][to.col] = piece;

    // 记录操作
    const action: GameAction = {
      actionType: capturedPiece ? ActionType.CAPTURE : ActionType.MOVE,
      camp: this.state.currentTurn,
      piece: { ...piece },
      from,
      to,
      capturedPiece,
      timestamp: Date.now(),
    };

    this.recordAction(action);
    this.clearSelection();

    if (this.state.phase !== GamePhase.GAME_OVER) {
      this.switchTurn();
    }

    this.moveValidator.updateBoard(this.state.board);

    return action;
  }

  /**
   * 检查是否可以移动此棋子
   */
  canMovePiece(piece: Piece): boolean {
    // 将/帅可以直接移动
    if (piece.type === PieceType.KING) {
      return piece.camp === this.state.currentTurn;
    }

    // 完全隐藏的棋子不能移动（需要先揭开）
    if (piece.visibility === VisibilityState.HIDDEN) {
      return false;
    }

    // 半隐藏的棋子：只有所属阵营可以移动
    if (piece.visibility === VisibilityState.CAMP_REVEALED) {
      return piece.camp === this.state.currentTurn;
    }

    // 完全揭开的棋子：只有所属阵营可以移动
    return piece.camp === this.state.currentTurn;
  }

  /**
   * 选中棋子
   */
  selectPiece(piece: Piece): void {
    const validMoves = this.moveValidator.getValidMoves(piece);
    this.state.selection = {
      piece,
      validMoves,
    };
  }

  /**
   * 清除选中
   */
  clearSelection(): void {
    this.state.selection = {
      piece: null,
      validMoves: [],
    };
  }

  /**
   * 获取棋子的有效移动位置
   */
  getValidMoves(piece: Piece): Position[] {
    return this.moveValidator.getValidMoves(piece);
  }

  /**
   * 检查是否可以揭开阵营
   */
  canRevealCamp(position: Position): boolean {
    const piece = this.getPieceAt(position);
    if (!piece) return false;
    return piece.visibility === VisibilityState.HIDDEN;
  }

  /**
   * 检查是否可以揭开类型
   */
  canRevealType(position: Position): boolean {
    const piece = this.getPieceAt(position);
    if (!piece) return false;
    return (
      piece.visibility === VisibilityState.CAMP_REVEALED &&
      piece.camp === this.state.currentTurn
    );
  }

  /**
   * 切换回合
   */
  private switchTurn(): void {
    this.state.currentTurn =
      this.state.currentTurn === Camp.RED ? Camp.BLACK : Camp.RED;
    this.state.turnCount++;
  }

  /**
   * 记录操作
   */
  private recordAction(action: GameAction): void {
    this.state.history.push(action);
  }

  /**
   * 重新开始游戏
   */
  restart(): void {
    this.initialize();
  }

  /**
   * 检查游戏是否结束
   */
  isGameOver(): boolean {
    return this.state.phase === GamePhase.GAME_OVER;
  }

  /**
   * 获取胜利者
   */
  getWinner(): Camp | null {
    return this.state.winner;
  }
}
