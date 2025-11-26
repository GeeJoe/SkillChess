import { GameState, Position } from '../types';
import { BOARD_CONFIG } from '../constants';
import { BoardRenderer } from './BoardRenderer';
import { PieceRenderer } from './PieceRenderer';
import { HighlightRenderer } from './HighlightRenderer';
import { pixelToCell } from '../utils/position';

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private boardRenderer: BoardRenderer;
  private pieceRenderer: PieceRenderer;
  private highlightRenderer: HighlightRenderer;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas 2d context');
    }
    this.ctx = ctx;

    // 设置画布尺寸
    this.canvas.width = BOARD_CONFIG.CANVAS_WIDTH;
    this.canvas.height = BOARD_CONFIG.CANVAS_HEIGHT;

    // 初始化子渲染器
    this.boardRenderer = new BoardRenderer(ctx);
    this.pieceRenderer = new PieceRenderer(ctx);
    this.highlightRenderer = new HighlightRenderer(ctx);
  }

  /**
   * 渲染游戏状态
   */
  render(gameState: GameState): void {
    // 清除画布
    this.clear();

    // 绘制棋盘
    this.boardRenderer.draw();

    // 绘制上一步移动标记
    const lastAction = gameState.history[gameState.history.length - 1];
    if (lastAction?.from && lastAction?.to) {
      this.highlightRenderer.drawLastMove(lastAction.from, lastAction.to);
    }

    // 绘制选中高亮
    if (gameState.selection.piece) {
      this.highlightRenderer.drawSelection(gameState.selection.piece.position);
      // 绘制可移动位置
      this.highlightRenderer.drawValidMoves(gameState.selection.validMoves);
    }

    // 绘制所有棋子
    this.pieceRenderer.drawAllPieces(gameState.board.cells);
  }

  /**
   * 清除画布
   */
  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * 像素坐标转换为棋盘格子坐标
   */
  pixelToCell(x: number, y: number): Position | null {
    return pixelToCell(x, y);
  }

  /**
   * 获取画布元素
   */
  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /**
   * 获取画布宽度
   */
  getWidth(): number {
    return BOARD_CONFIG.CANVAS_WIDTH;
  }

  /**
   * 获取画布高度
   */
  getHeight(): number {
    return BOARD_CONFIG.CANVAS_HEIGHT;
  }
}
