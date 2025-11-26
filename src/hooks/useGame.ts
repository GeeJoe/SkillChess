import { useState, useRef, useCallback, useEffect } from 'react';
import { Game } from '../core/Game';
import {
  GameState,
  Position,
  Piece,
  Camp,
  VisibilityState,
  PieceType,
  GamePhase,
} from '../types';
import { isSamePosition } from '../utils/position';

export interface UseGameReturn {
  gameState: GameState;
  handleCellClick: (position: Position) => void;
  restart: () => void;
  isGameOver: boolean;
  winner: Camp | null;
}

export function useGame(): UseGameReturn {
  const gameRef = useRef<Game>(new Game());
  const [gameState, setGameState] = useState<GameState>(() => {
    gameRef.current.initialize();
    return gameRef.current.getState();
  });

  // 更新状态的辅助函数
  const updateState = useCallback(() => {
    setGameState({ ...gameRef.current.getState() });
  }, []);

  /**
   * 处理格子点击
   */
  const handleCellClick = useCallback(
    (position: Position) => {
      const game = gameRef.current;
      const state = game.getState();

      // 游戏结束后不处理点击
      if (state.phase === GamePhase.GAME_OVER) {
        return;
      }

      const clickedPiece = game.getPieceAt(position);
      const { selection, currentTurn } = state;

      // 情况1: 没有选中任何棋子
      if (!selection.piece) {
        if (!clickedPiece) return;

        // 点击完全隐藏的棋子 -> 揭开阵营
        if (clickedPiece.visibility === VisibilityState.HIDDEN) {
          game.revealCamp(position);
          updateState();
          return;
        }

        // 点击半隐藏的己方棋子 -> 选中（可以移动或揭开类型）
        if (clickedPiece.visibility === VisibilityState.CAMP_REVEALED) {
          if (clickedPiece.camp === currentTurn) {
            game.selectPiece(clickedPiece);
            updateState();
          }
          return;
        }

        // 点击完全揭开的棋子 -> 只能选中己方棋子
        if (clickedPiece.visibility === VisibilityState.FULLY_REVEALED) {
          if (clickedPiece.camp === currentTurn) {
            game.selectPiece(clickedPiece);
            updateState();
          }
          return;
        }

        // 点击将/帅 -> 选中
        if (
          clickedPiece.type === PieceType.KING &&
          clickedPiece.camp === currentTurn
        ) {
          game.selectPiece(clickedPiece);
          updateState();
          return;
        }
      }
      // 情况2: 已经选中了棋子
      else {
        const selectedPiece = selection.piece;

        // 点击同一个棋子
        if (isSamePosition(selectedPiece.position, position)) {
          // 如果是半隐藏状态的己方棋子，双击揭开类型
          if (
            selectedPiece.visibility === VisibilityState.CAMP_REVEALED &&
            selectedPiece.camp === currentTurn
          ) {
            game.revealType(position);
            updateState();
          } else {
            // 否则取消选中
            game.clearSelection();
            updateState();
          }
          return;
        }

        // 点击有效移动位置 -> 移动棋子
        if (selection.validMoves.some((p) => isSamePosition(p, position))) {
          game.movePiece(selectedPiece.position, position);
          updateState();
          return;
        }

        // 点击其他位置
        if (clickedPiece) {
          // 点击己方棋子 -> 重新选择
          if (
            clickedPiece.camp === currentTurn &&
            clickedPiece.visibility !== VisibilityState.HIDDEN
          ) {
            game.selectPiece(clickedPiece);
            updateState();
            return;
          }

          // 点击完全隐藏的棋子 -> 揭开阵营
          if (clickedPiece.visibility === VisibilityState.HIDDEN) {
            game.clearSelection();
            game.revealCamp(position);
            updateState();
            return;
          }
        }

        // 其他情况：取消选中
        game.clearSelection();
        updateState();
      }
    },
    [updateState]
  );

  /**
   * 重新开始游戏
   */
  const restart = useCallback(() => {
    gameRef.current.restart();
    updateState();
  }, [updateState]);

  return {
    gameState,
    handleCellClick,
    restart,
    isGameOver: gameState.phase === GamePhase.GAME_OVER,
    winner: gameState.winner,
  };
}
