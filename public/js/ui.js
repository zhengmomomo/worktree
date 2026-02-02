/**
 * UI 管理类 - 处理用户界面交互
 */
class UIManager {
  constructor(game) {
    this.game = game;
    this.startBtn = document.getElementById('startBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.scoreElement = document.getElementById('score');
    this.highScoreElement = document.getElementById('highScore');
    this.leaderboardList = document.getElementById('leaderboardList');

    this.bindEvents();
    this.loadLeaderboard();
  }

  /**
   * 绑定按钮事件
   */
  bindEvents() {
    // 开始按钮
    if (this.startBtn) {
      this.startBtn.addEventListener('click', () => {
        this.game.start();
        this.updateButtonStates();
      });
    }

    // 暂停按钮
    if (this.pauseBtn) {
      this.pauseBtn.addEventListener('click', () => {
        this.game.togglePause();
        this.updateButtonStates();
      });
    }

    // 监听游戏状态变化
    this.stateCheckInterval = setInterval(() => {
      this.updateButtonStates();
    }, 100);
  }

  /**
   * 更新按钮状态
   */
  updateButtonStates() {
    const state = this.game.getState();

    if (this.startBtn) {
      if (state === GameState.PLAYING) {
        this.startBtn.textContent = 'RESTART';
        this.startBtn.disabled = false;
      } else if (state === GameState.PAUSED) {
        this.startBtn.textContent = 'RESTART';
        this.startBtn.disabled = false;
      } else {
        this.startBtn.textContent = 'START GAME';
        this.startBtn.disabled = false;
      }
    }

    if (this.pauseBtn) {
      if (state === GameState.PLAYING) {
        this.pauseBtn.textContent = 'PAUSE';
        this.pauseBtn.disabled = false;
      } else if (state === GameState.PAUSED) {
        this.pauseBtn.textContent = 'RESUME';
        this.pauseBtn.disabled = false;
      } else {
        this.pauseBtn.textContent = 'PAUSE';
        this.pauseBtn.disabled = true;
      }
    }
  }

  /**
   * 加载排行榜
   */
  async loadLeaderboard() {
    try {
      const response = await fetch('/api/game/leaderboard');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          this.renderLeaderboard(data.highScores);
        }
      }
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
      this.renderDefaultLeaderboard();
    }
  }

  /**
   * 渲染排行榜
   * @param {Array} highScores - 高分记录数组
   */
  renderLeaderboard(highScores) {
    if (!this.leaderboardList) return;

    if (!highScores || highScores.length === 0) {
      this.leaderboardList.innerHTML = '<li>No records yet</li>';
      return;
    }

    this.leaderboardList.innerHTML = highScores
      .slice(0, 5)
      .map((record, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        const date = new Date(record.date).toLocaleDateString();
        return `
          <li>
            <span>${medal} ${record.score}</span>
            <span style="font-size: 11px; color: #666;">${date}</span>
          </li>
        `;
      })
      .join('');
  }

  /**
   * 渲染默认排行榜
   */
  renderDefaultLeaderboard() {
    if (this.leaderboardList) {
      this.leaderboardList.innerHTML = '<li>No records yet</li>';
    }
  }

  /**
   * 更新分数显示
   */
  updateScore() {
    if (this.scoreElement) {
      this.scoreElement.textContent = this.game.getScore();
    }
    if (this.highScoreElement) {
      this.highScoreElement.textContent = this.game.getHighScore();
    }
  }

  /**
   * 显示通知
   * @param {string} message - 消息内容
   * @param {string} type - 消息类型
   */
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 25px;
      background: rgba(0, 243, 255, 0.1);
      border: 1px solid #00f3ff;
      color: #00f3ff;
      border-radius: 5px;
      box-shadow: 0 0 20px rgba(0, 243, 255, 0.3);
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 2000);
  }

  /**
   * 销毁UI管理器
   */
  destroy() {
    if (this.stateCheckInterval) {
      clearInterval(this.stateCheckInterval);
    }
  }
}

/**
 * 全局排行榜更新函数
 * @param {Array} highScores - 高分记录数组
 */
window.updateLeaderboard = function(highScores) {
  const leaderboardList = document.getElementById('leaderboardList');
  if (!leaderboardList) return;

  if (!highScores || highScores.length === 0) {
    leaderboardList.innerHTML = '<li>No records yet</li>';
    return;
  }

  leaderboardList.innerHTML = highScores
    .slice(0, 5)
    .map((record, index) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
      const date = new Date(record.date).toLocaleDateString();
      return `
        <li>
          <span>${medal} ${record.score}</span>
          <span style="font-size: 11px; color: #666;">${date}</span>
        </li>
      `;
    })
    .join('');
};

/**
 * 添加动画样式
 */
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

/**
 * 页面加载完成后初始化游戏
 */
document.addEventListener('DOMContentLoaded', () => {
  // 创建游戏实例
  window.game = new Game('gameCanvas');

  // 创建UI管理器
  window.uiManager = new UIManager(window.game);

  // 添加键盘提示音效（可选）
  console.log('%c NEON SNAKE ', 'background: #00f3ff; color: #000; font-size: 20px; font-weight: bold;');
  console.log('%c Game loaded successfully! ', 'color: #ff00ff;');
  console.log('%c Controls: Arrow Keys or WASD ', 'color: #00ff00;');
  console.log('%c Press SPACE to pause ', 'color: #ffff00;');
});
