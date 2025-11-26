import { BOARD_CONFIG, COLORS } from '../constants';

export class BoardRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  /**
   * 绘制完整棋盘
   */
  draw(): void {
    this.drawBackground();
    this.drawGrid();
    this.drawRiver();
    this.drawPalace();
    this.drawPositionMarks();
  }

  /**
   * 绘制棋盘背景
   */
  private drawBackground(): void {
    const { ctx } = this;
    ctx.fillStyle = COLORS.BOARD_BACKGROUND;
    ctx.fillRect(0, 0, BOARD_CONFIG.CANVAS_WIDTH, BOARD_CONFIG.CANVAS_HEIGHT);
  }

  /**
   * 绘制棋盘格线
   */
  private drawGrid(): void {
    const { ctx } = this;
    const { BOARD_PADDING, CELL_SIZE, COLS, ROWS } = BOARD_CONFIG;

    ctx.strokeStyle = COLORS.BOARD_LINE;
    ctx.lineWidth = 1.5;

    // 绘制横线
    for (let row = 0; row < ROWS; row++) {
      const y = BOARD_PADDING + row * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(BOARD_PADDING, y);
      ctx.lineTo(BOARD_PADDING + (COLS - 1) * CELL_SIZE, y);
      ctx.stroke();
    }

    // 绘制竖线（注意河界处竖线断开）
    for (let col = 0; col < COLS; col++) {
      const x = BOARD_PADDING + col * CELL_SIZE;

      // 上半部分（黑方）
      ctx.beginPath();
      ctx.moveTo(x, BOARD_PADDING);
      ctx.lineTo(x, BOARD_PADDING + 4 * CELL_SIZE);
      ctx.stroke();

      // 下半部分（红方）
      ctx.beginPath();
      ctx.moveTo(x, BOARD_PADDING + 5 * CELL_SIZE);
      ctx.lineTo(x, BOARD_PADDING + 9 * CELL_SIZE);
      ctx.stroke();
    }

    // 边框竖线穿过河界
    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING, BOARD_PADDING);
    ctx.lineTo(BOARD_PADDING, BOARD_PADDING + 9 * CELL_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING + 8 * CELL_SIZE, BOARD_PADDING);
    ctx.lineTo(BOARD_PADDING + 8 * CELL_SIZE, BOARD_PADDING + 9 * CELL_SIZE);
    ctx.stroke();
  }

  /**
   * 绘制楚河汉界
   */
  private drawRiver(): void {
    const { ctx } = this;
    const { BOARD_PADDING, CELL_SIZE } = BOARD_CONFIG;

    ctx.font = 'bold 28px KaiTi, SimKai, serif';
    ctx.fillStyle = COLORS.RIVER_TEXT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const riverY = BOARD_PADDING + 4.5 * CELL_SIZE;

    // 楚河
    ctx.fillText('楚', BOARD_PADDING + 1.5 * CELL_SIZE, riverY);
    ctx.fillText('河', BOARD_PADDING + 2.5 * CELL_SIZE, riverY);

    // 汉界
    ctx.fillText('漢', BOARD_PADDING + 5.5 * CELL_SIZE, riverY);
    ctx.fillText('界', BOARD_PADDING + 6.5 * CELL_SIZE, riverY);
  }

  /**
   * 绘制九宫格斜线
   */
  private drawPalace(): void {
    const { ctx } = this;
    const { BOARD_PADDING, CELL_SIZE } = BOARD_CONFIG;

    ctx.strokeStyle = COLORS.BOARD_LINE;
    ctx.lineWidth = 1.5;

    // 黑方九宫格
    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING + 3 * CELL_SIZE, BOARD_PADDING);
    ctx.lineTo(BOARD_PADDING + 5 * CELL_SIZE, BOARD_PADDING + 2 * CELL_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING + 5 * CELL_SIZE, BOARD_PADDING);
    ctx.lineTo(BOARD_PADDING + 3 * CELL_SIZE, BOARD_PADDING + 2 * CELL_SIZE);
    ctx.stroke();

    // 红方九宫格
    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING + 3 * CELL_SIZE, BOARD_PADDING + 7 * CELL_SIZE);
    ctx.lineTo(BOARD_PADDING + 5 * CELL_SIZE, BOARD_PADDING + 9 * CELL_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(BOARD_PADDING + 5 * CELL_SIZE, BOARD_PADDING + 7 * CELL_SIZE);
    ctx.lineTo(BOARD_PADDING + 3 * CELL_SIZE, BOARD_PADDING + 9 * CELL_SIZE);
    ctx.stroke();
  }

  /**
   * 绘制炮/兵位置标记
   */
  private drawPositionMarks(): void {
    const { ctx } = this;
    const { BOARD_PADDING, CELL_SIZE } = BOARD_CONFIG;

    const markSize = 8;
    const markOffset = 4;

    ctx.strokeStyle = COLORS.BOARD_LINE;
    ctx.lineWidth = 1;

    const drawMark = (x: number, y: number, position: 'all' | 'left' | 'right') => {
      // 左上
      if (position === 'all' || position === 'left') {
        ctx.beginPath();
        ctx.moveTo(x - markOffset - markSize, y - markOffset);
        ctx.lineTo(x - markOffset, y - markOffset);
        ctx.lineTo(x - markOffset, y - markOffset - markSize);
        ctx.stroke();

        // 左下
        ctx.beginPath();
        ctx.moveTo(x - markOffset - markSize, y + markOffset);
        ctx.lineTo(x - markOffset, y + markOffset);
        ctx.lineTo(x - markOffset, y + markOffset + markSize);
        ctx.stroke();
      }

      // 右上
      if (position === 'all' || position === 'right') {
        ctx.beginPath();
        ctx.moveTo(x + markOffset + markSize, y - markOffset);
        ctx.lineTo(x + markOffset, y - markOffset);
        ctx.lineTo(x + markOffset, y - markOffset - markSize);
        ctx.stroke();

        // 右下
        ctx.beginPath();
        ctx.moveTo(x + markOffset + markSize, y + markOffset);
        ctx.lineTo(x + markOffset, y + markOffset);
        ctx.lineTo(x + markOffset, y + markOffset + markSize);
        ctx.stroke();
      }
    };

    // 炮位置标记
    const cannonPositions = [
      { row: 2, col: 1 },
      { row: 2, col: 7 },
      { row: 7, col: 1 },
      { row: 7, col: 7 },
    ];

    for (const pos of cannonPositions) {
      const x = BOARD_PADDING + pos.col * CELL_SIZE;
      const y = BOARD_PADDING + pos.row * CELL_SIZE;
      drawMark(x, y, 'all');
    }

    // 兵/卒位置标记
    const pawnPositions = [
      { row: 3, col: 0 },
      { row: 3, col: 2 },
      { row: 3, col: 4 },
      { row: 3, col: 6 },
      { row: 3, col: 8 },
      { row: 6, col: 0 },
      { row: 6, col: 2 },
      { row: 6, col: 4 },
      { row: 6, col: 6 },
      { row: 6, col: 8 },
    ];

    for (const pos of pawnPositions) {
      const x = BOARD_PADDING + pos.col * CELL_SIZE;
      const y = BOARD_PADDING + pos.row * CELL_SIZE;

      // 边缘位置只绘制一侧
      if (pos.col === 0) {
        drawMark(x, y, 'right');
      } else if (pos.col === 8) {
        drawMark(x, y, 'left');
      } else {
        drawMark(x, y, 'all');
      }
    }
  }
}
