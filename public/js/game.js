/**
 * 游戏状态枚举
 */
const GameState = {
  MENU: 'menu',       // 菜单状态
  PLAYING: 'playing', // 游戏中
  PAUSED: 'paused',   // 暂停
  GAMEOVER: 'gameover' // 游戏结束
};

/**
 * Game 类 - 游戏主逻辑
 */
class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    // 游戏配置
    this.gridSize = 30; // 30x30网格
    this.cellSize = this.canvas.width / this.gridSize;

    // 游戏对象
    this.snake = new Snake(this.gridSize, this.cellSize);
    this.food = new Food(this.gridSize, this.cellSize);

    // 游戏状态
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('highScore')) || 0;
    this.state = GameState.MENU;
    this.gameLoop = null;
    this.speed = 100; // 毫秒

    // 绑定事件
    this.bindEvents();

    // 初始化显示
    this.updateScore();
    this.drawMenu();
  }

  /**
   * 绑定键盘事件
   */
  bindEvents() {
    document.addEventListener('keydown', (e) => {
      const keyMap = {
        'ArrowUp': [0, -1], 'w': [0, -1], 'W': [0, -1],
        'ArrowDown': [0, 1], 's': [0, 1], 'S': [0, 1],
        'ArrowLeft': [-1, 0], 'a': [-1, 0], 'A': [-1, 0],
        'ArrowRight': [1, 0], 'd': [1, 0], 'D': [1, 0]
      };

      // 方向控制
      if (keyMap[e.key]) {
        e.preventDefault();
        if (this.state === GameState.PLAYING) {
          const [x, y] = keyMap[e.key];
          this.snake.setDirection(x, y);
        }
      }

      // 空格键暂停/继续
      if (e.key === ' ') {
        e.preventDefault();
        if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
          this.togglePause();
        } else if (this.state === GameState.GAMEOVER || this.state === GameState.MENU) {
          this.start();
        }
      }

      // Enter键开始游戏
      if (e.key === 'Enter') {
        e.preventDefault();
        if (this.state === GameState.MENU || this.state === GameState.GAMEOVER) {
          this.start();
        }
      }
    });
  }

  /**
   * 开始游戏
   */
  start() {
    this.snake.reset();
    this.food.spawn(this.snake.getBody());
    this.score = 0;
    this.speed = 100;
    this.state = GameState.PLAYING;
    this.updateScore();

    if (this.gameLoop) clearInterval(this.gameLoop);
    this.gameLoop = setInterval(() => this.update(), this.speed);

    // 通知后端游戏开始
    this.notifyGameStart();
  }

  /**
   * 暂停/继续游戏
   */
  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      clearInterval(this.gameLoop);
      this.drawPause();
    } else if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.gameLoop = setInterval(() => this.update(), this.speed);
    }
  }

  /**
   * 游戏主循环更新
   */
  update() {
    if (this.state !== GameState.PLAYING) return;

    // 移动蛇
    this.snake.move();

    // 检测碰撞
    const collision = this.snake.checkCollision();
    if (collision) {
      this.gameOver();
      return;
    }

    // 检测吃食物
    if (this.food.isEaten(this.snake.getHead())) {
      this.snake.grow();
      const points = this.food.getScore();
      this.score += points;
      this.updateScore();
      this.food.spawn(this.snake.getBody());

      // 加速
      if (this.score % 50 === 0 && this.speed > 50) {
        this.speed -= 5;
        clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), this.speed);
      }
    }

    // 绘制画面
    this.draw();
  }

  /**
   * 绘制游戏画面
   */
  draw() {
    // 清空画布
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制网格
    this.drawGrid();

    // 绘制食物和蛇
    this.food.draw(this.ctx);
    this.snake.draw(this.ctx);
  }

  /**
   * 绘制网格
   */
  drawGrid() {
    this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.08)';
    this.ctx.lineWidth = 0.5;

    for (let i = 0; i <= this.gridSize; i++) {
      const pos = i * this.cellSize;

      // 垂直线
      this.ctx.beginPath();
      this.ctx.moveTo(pos, 0);
      this.ctx.lineTo(pos, this.canvas.height);
      this.ctx.stroke();

      // 水平线
      this.ctx.beginPath();
      this.ctx.moveTo(0, pos);
      this.ctx.lineTo(this.canvas.width, pos);
      this.ctx.stroke();
    }
  }

  /**
   * 绘制菜单画面
   */
  drawMenu() {
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawGrid();

    // 绘制标题
    this.ctx.fillStyle = '#00f3ff';
    this.ctx.font = 'bold 36px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.shadowColor = '#00f3ff';
    this.ctx.shadowBlur = 20;
    this.ctx.fillText('NEON SNAKE', this.canvas.width / 2, this.canvas.height / 2 - 40);

    // 绘制提示
    this.ctx.fillStyle = '#ff00ff';
    this.ctx.font = '18px monospace';
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.shadowBlur = 15;
    this.ctx.fillText('Press START or ENTER', this.canvas.width / 2, this.canvas.height / 2 + 20);

    this.ctx.shadowBlur = 0;
  }

  /**
   * 绘制暂停画面
   */
  drawPause() {
    // 保留游戏画面，叠加暂停文字
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ff00ff';
    this.ctx.font = 'bold 48px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.shadowBlur = 20;
    this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);

    this.ctx.fillStyle = '#00f3ff';
    this.ctx.font = '16px monospace';
    this.ctx.shadowColor = '#00f3ff';
    this.ctx.fillText('Press SPACE to continue', this.canvas.width / 2, this.canvas.height / 2 + 40);

    this.ctx.shadowBlur = 0;
  }

  /**
   * 游戏结束
   */
  gameOver() {
    this.state = GameState.GAMEOVER;
    clearInterval(this.gameLoop);

    // 保存分数
    this.saveScore();

    // 绘制游戏结束画面
    this.drawGameOver();
  }

  /**
   * 绘制游戏结束画面
   */
  drawGameOver() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ff00ff';
    this.ctx.font = 'bold 48px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.shadowBlur = 20;
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 30);

    this.ctx.fillStyle = '#00f3ff';
    this.ctx.font = '24px monospace';
    this.ctx.shadowColor = '#00f3ff';
    this.ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 20);

    // 显示最高分提示
    if (this.score >= this.highScore && this.score > 0) {
      this.ctx.fillStyle = '#ffff00';
      this.ctx.font = '18px monospace';
      this.ctx.shadowColor = '#ffff00';
      this.ctx.fillText('NEW HIGH SCORE!', this.canvas.width / 2, this.canvas.height / 2 + 60);
    }

    this.ctx.fillStyle = '#ff00ff';
    this.ctx.font = '14px monospace';
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.fillText('Press START or ENTER to play again', this.canvas.width / 2, this.canvas.height / 2 + 100);

    this.ctx.shadowBlur = 0;
  }

  /**
   * 更新分数显示
   */
  updateScore() {
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');

    if (scoreElement) {
      scoreElement.textContent = this.score;
      // 添加分数变化动画
      scoreElement.style.animation = 'none';
      setTimeout(() => {
        scoreElement.style.animation = 'score-pulse 0.5s ease';
      }, 10);
    }

    if (highScoreElement) {
      highScoreElement.textContent = this.highScore;
    }

    // 更新本地存储的最高分
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('highScore', this.highScore);
    }
  }

  /**
   * 保存分数到后端
   */
  async saveScore() {
    try {
      const response = await fetch('/api/game/over', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: this.score })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && window.updateLeaderboard) {
          window.updateLeaderboard(data.highScores);
        }
      }
    } catch (error) {
      console.error('Failed to save score:', error);
    }
  }

  /**
   * 通知后端游戏开始
   */
  async notifyGameStart() {
    try {
      await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error) {
      console.error('Failed to notify game start:', error);
    }
  }

  /**
   * 获取当前游戏状态
   * @returns {string} 游戏状态
   */
  getState() {
    return this.state;
  }

  /**
   * 获取当前分数
   * @returns {number} 分数
   */
  getScore() {
    return this.score;
  }

  /**
   * 获取最高分
   * @returns {number} 最高分
   */
  getHighScore() {
    return this.highScore;
  }
}
