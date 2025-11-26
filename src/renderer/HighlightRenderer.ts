import { Position } from '../types';
import { BOARD_CONFIG, COLORS } from '../constants';
import { cellToPixel } from '../utils/position';

export class HighlightRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  /**
   * 绘制选中高亮
   */
  drawSelection(position: Position): void {
    const { ctx } = this;
    const { x, y } = cellToPixel(position);
    const radius = BOARD_CONFIG.PIECE_RADIUS + 4;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.SELECTION_COLOR;
    ctx.fill();
  }

  /**
   * 绘制可移动位置
   */
  drawValidMoves(positions: Position[]): void {
    const { ctx } = this;

    for (const position of positions) {
      const { x, y } = cellToPixel(position);

      // 绘制圆点表示可移动位置
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.VALID_MOVE_COLOR;
      ctx.fill();

      // 如果该位置有棋子（可以吃子），绘制圆环
      ctx.beginPath();
      ctx.arc(x, y, BOARD_CONFIG.PIECE_RADIUS + 2, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.VALID_MOVE_COLOR;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  /**
   * 绘制上一步移动标记
   */
  drawLastMove(from: Position, to: Position): void {
    const { ctx } = this;

    // 起点标记
    const fromPixel = cellToPixel(from);
    ctx.beginPath();
    ctx.arc(fromPixel.x, fromPixel.y, BOARD_CONFIG.PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.LAST_MOVE_COLOR;
    ctx.fill();

    // 终点标记
    const toPixel = cellToPixel(to);
    ctx.beginPath();
    ctx.arc(toPixel.x, toPixel.y, BOARD_CONFIG.PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.LAST_MOVE_COLOR;
    ctx.fill();
  }
}
