import React from 'react';
import styles from './ActionPanel.module.css';

interface ActionPanelProps {
  onRestart: () => void;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({ onRestart }) => {
  return (
    <div className={styles.container}>
      <button className={styles.restartButton} onClick={onRestart}>
        重新开始
      </button>
    </div>
  );
};
