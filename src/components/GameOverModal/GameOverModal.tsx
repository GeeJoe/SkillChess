import React from 'react';
import { Camp } from '../../types';
import styles from './GameOverModal.module.css';

interface GameOverModalProps {
  winner: Camp;
  onPlayAgain: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  winner,
  onPlayAgain,
}) => {
  const isRedWinner = winner === Camp.RED;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.title}>游戏结束</div>
        <div
          className={`${styles.winner} ${
            isRedWinner ? styles.redWinner : styles.blackWinner
          }`}
        >
          {isRedWinner ? '红方' : '黑方'} 获胜!
        </div>
        <button className={styles.playAgainButton} onClick={onPlayAgain}>
          再来一局
        </button>
      </div>
    </div>
  );
};
