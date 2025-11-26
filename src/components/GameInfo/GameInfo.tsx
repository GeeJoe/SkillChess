import React from 'react';
import { Camp, Piece, PIECE_NAMES } from '../../types';
import styles from './GameInfo.module.css';

interface GameInfoProps {
  currentTurn: Camp;
  turnCount: number;
  capturedPieces: {
    red: Piece[];
    black: Piece[];
  };
}

export const GameInfo: React.FC<GameInfoProps> = ({
  currentTurn,
  turnCount,
  capturedPieces,
}) => {
  const isRedTurn = currentTurn === Camp.RED;

  const renderCapturedPieces = (pieces: Piece[], camp: Camp) => {
    if (pieces.length === 0) return <span className={styles.noPieces}>无</span>;

    return pieces.map((piece, index) => {
      const name = PIECE_NAMES[piece.type][camp === Camp.RED ? 'red' : 'black'];
      return (
        <span
          key={index}
          className={`${styles.capturedPiece} ${
            camp === Camp.RED ? styles.redPiece : styles.blackPiece
          }`}
        >
          {name}
        </span>
      );
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.turnInfo}>
        <div className={styles.turnLabel}>当前回合</div>
        <div
          className={`${styles.turnIndicator} ${
            isRedTurn ? styles.redTurn : styles.blackTurn
          }`}
        >
          {isRedTurn ? '红方' : '黑方'}
        </div>
        <div className={styles.turnCount}>第 {Math.ceil(turnCount / 2) || 1} 回合</div>
      </div>

      <div className={styles.capturedSection}>
        <div className={styles.capturedGroup}>
          <div className={styles.capturedLabel}>红方被吃:</div>
          <div className={styles.capturedList}>
            {renderCapturedPieces(capturedPieces.red, Camp.RED)}
          </div>
        </div>
        <div className={styles.capturedGroup}>
          <div className={styles.capturedLabel}>黑方被吃:</div>
          <div className={styles.capturedList}>
            {renderCapturedPieces(capturedPieces.black, Camp.BLACK)}
          </div>
        </div>
      </div>

      <div className={styles.rules}>
        <div className={styles.rulesTitle}>操作说明</div>
        <ul className={styles.rulesList}>
          <li>点击 <span className={styles.highlight}>?</span> 棋子揭开阵营</li>
          <li>双击己方 <span className={styles.highlight}>红/黑</span> 棋子揭开类型</li>
          <li>选中棋子后点击目标位置移动</li>
          <li>隐藏棋子按位置规则移动</li>
        </ul>
      </div>
    </div>
  );
};
