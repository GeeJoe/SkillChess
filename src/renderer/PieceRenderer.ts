import { Piece, Camp, VisibilityState, PIECE_NAMES } from '../types';
import { BOARD_CONFIG, COLORS } from '../constants';
import { cellToPixel } from '../utils/position';

export class PieceRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  /**
   * 绘制棋子
   */
  drawPiece(piece: Piece): void {
    const { x, y } = cellToPixel(piece.position);

    switch (piece.visibility) {
      case VisibilityState.HIDDEN:
        this.drawHiddenPiece(x, y);
        break;
      case VisibilityState.CAMP_REVEALED:
        this.drawCampRevealedPiece(x, y, piece.camp);
        break;
      case VisibilityState.FULLY_REVEALED:
        this.drawFullyRevealedPiece(x, y, piece);
        break;
    }
  }

  /**
   * 绘制完全隐藏的棋子
   */
  private drawHiddenPiece(x: number, y: number): void {
    const { ctx } = this;
    const radius = BOARD_CONFIG.PIECE_RADIUS;

    // 绘制棋子背景
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.HIDDEN_PIECE_BG;
    ctx.fill();

    // 绘制边框
    ctx.strokeStyle = COLORS.HIDDEN_PIECE_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制问号
    ctx.fillStyle = COLORS.HIDDEN_PIECE_TEXT;
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x, y);
  }

  /**
   * 绘制阵营已知的棋子
   */
  private drawCampRevealedPiece(x: number, y: number, camp: Camp): void {
    const { ctx } = this;
    const radius = BOARD_CONFIG.PIECE_RADIUS;

    const isRed = camp === Camp.RED;
    const bgColor = isRed ? COLORS.RED_PIECE_BG : COLORS.BLACK_PIECE_BG;
    const borderColor = isRed ? COLORS.RED_PIECE_BORDER : COLORS.BLACK_PIECE_BORDER;
    const textColor = isRed ? COLORS.RED_PIECE_TEXT : COLORS.BLACK_PIECE_TEXT;
    const campText = isRed ? '红' : '黑';

    // 绘制棋子背景
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();

    // 绘制边框（虚线表示半隐藏状态）
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 绘制阵营文字
    ctx.fillStyle = textColor;
    ctx.font = 'bold 26px KaiTi, SimKai, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(campText, x, y);
  }

  /**
   * 绘制完全揭开的棋子
   */
  private drawFullyRevealedPiece(x: number, y: number, piece: Piece): void {
    const { ctx } = this;
    const radius = BOARD_CONFIG.PIECE_RADIUS;

    const isRed = piece.camp === Camp.RED;
    const bgColor = isRed ? COLORS.RED_PIECE_BG : COLORS.BLACK_PIECE_BG;
    const borderColor = isRed ? COLORS.RED_PIECE_BORDER : COLORS.BLACK_PIECE_BORDER;
    const textColor = isRed ? COLORS.RED_PIECE_TEXT : COLORS.BLACK_PIECE_TEXT;

    // 获取棋子名称
    const pieceName = PIECE_NAMES[piece.type][isRed ? 'red' : 'black'];

    // 绘制外圈
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // 绘制内圈
    ctx.beginPath();
    ctx.arc(x, y, radius - 5, 0, Math.PI * 2);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 绘制棋子文字
    ctx.fillStyle = textColor;
    ctx.font = 'bold 28px KaiTi, SimKai, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pieceName, x, y);
  }

  /**
   * 绘制所有棋子
   */
  drawAllPieces(pieces: (Piece | null)[][]): void {
    for (let row = 0; row < pieces.length; row++) {
      for (let col = 0; col < pieces[row].length; col++) {
        const piece = pieces[row][col];
        if (piece) {
          this.drawPiece(piece);
        }
      }
    }
  }
}
