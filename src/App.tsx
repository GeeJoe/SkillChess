import { useGame } from './hooks';
import { GameBoard } from './components/GameBoard';
import { GameInfo } from './components/GameInfo';
import { ActionPanel } from './components/ActionPanel';
import { GameOverModal } from './components/GameOverModal';
import './styles/global.css';

function App() {
  const { gameState, handleCellClick, restart, isGameOver, winner } = useGame();

  return (
    <div className="app">
      <header className="header">
        <h1>中国象棋 - 阵营混乱揭棋</h1>
      </header>

      <main className="main">
        <div className="gameContainer">
          <GameBoard gameState={gameState} onCellClick={handleCellClick} />
          <GameInfo
            currentTurn={gameState.currentTurn}
            turnCount={gameState.turnCount}
            capturedPieces={gameState.capturedPieces}
          />
        </div>

        <ActionPanel onRestart={restart} />
      </main>

      {isGameOver && winner && (
        <GameOverModal winner={winner} onPlayAgain={restart} />
      )}
    </div>
  );
}

export default App;
