import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, Position } from '../../types';
import { CanvasRenderer } from '../../renderer';
import styles from './GameBoard.module.css';

interface GameBoardProps {
  gameState: GameState;
  onCellClick: (position: Position) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  onCellClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);

  // 初始化渲染器
  useEffect(() => {
    if (canvasRef.current && !rendererRef.current) {
      rendererRef.current = new CanvasRenderer(canvasRef.current);
    }
  }, []);

  // 渲染游戏状态
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.render(gameState);
    }
  }, [gameState]);

  // 处理点击事件
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!rendererRef.current || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const position = rendererRef.current.pixelToCell(x, y);
      if (position) {
        onCellClick(position);
      }
    },
    [onCellClick]
  );

  return (
    <div className={styles.boardContainer}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onClick={handleClick}
      />
    </div>
  );
};
