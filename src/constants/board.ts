// 棋盘配置
export const BOARD_CONFIG = {
  // 棋盘尺寸
  COLS: 9,
  ROWS: 10,

  // 绘制尺寸（像素）
  CELL_SIZE: 60,
  PIECE_RADIUS: 26,
  BOARD_PADDING: 40,

  // 计算得到的画布尺寸
  get CANVAS_WIDTH() {
    return this.CELL_SIZE * (this.COLS - 1) + this.BOARD_PADDING * 2;
  },
  get CANVAS_HEIGHT() {
    return this.CELL_SIZE * (this.ROWS - 1) + this.BOARD_PADDING * 2;
  },
};

// 颜色配置
export const COLORS = {
  // 棋盘
  BOARD_BACKGROUND: '#DEB887',
  BOARD_LINE: '#8B4513',
  RIVER_TEXT: '#8B4513',

  // 棋子
  RED_PIECE_BG: '#FFEFD5',
  RED_PIECE_BORDER: '#DC143C',
  RED_PIECE_TEXT: '#DC143C',

  BLACK_PIECE_BG: '#F5F5F5',
  BLACK_PIECE_BORDER: '#2F4F4F',
  BLACK_PIECE_TEXT: '#2F4F4F',

  HIDDEN_PIECE_BG: '#A9A9A9',
  HIDDEN_PIECE_BORDER: '#696969',
  HIDDEN_PIECE_TEXT: '#FFFFFF',

  // 高亮
  SELECTION_COLOR: 'rgba(255, 215, 0, 0.6)',
  VALID_MOVE_COLOR: 'rgba(50, 205, 50, 0.5)',
  LAST_MOVE_COLOR: 'rgba(135, 206, 250, 0.5)',
};

// 九宫格范围
export const PALACE = {
  RED: {
    rowMin: 7,
    rowMax: 9,
    colMin: 3,
    colMax: 5,
  },
  BLACK: {
    rowMin: 0,
    rowMax: 2,
    colMin: 3,
    colMax: 5,
  },
};

// 河界
export const RIVER = {
  RED_SIDE_START: 5,  // 红方河界起始行
  BLACK_SIDE_END: 4,  // 黑方河界结束行
};
