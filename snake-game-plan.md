# 霓虹赛博贪吃蛇游戏 - 开发方案

## 项目概述

| 项目 | 说明 |
|------|------|
| 游戏名称 | Neon Snake（霓虹贪吃蛇） |
| 技术栈 | 前端：HTML/CSS/JavaScript \| 后端：Node.js + Express |
| 游戏类型 | 单机版贪吃蛇 |
| UI风格 | 霓虹赛博朋克风格 |

---

## 一、项目目录结构

```
neon-snake/
├── server/
│   ├── index.js          # 后端服务入口
│   ├── routes/
│   │   └── game.js       # 游戏API路由
│   └── package.json
├── public/
│   ├── index.html        # 主页面
│   ├── css/
│   │   ├── style.css     # 主样式
│   │   └── neon.css      # 霓虹特效样式
│   └── js/
│       ├── game.js       # 游戏核心逻辑
│       ├── snake.js      # 蛇类定义
│       ├── food.js       # 食物类定义
│       └── ui.js         # UI交互逻辑
└── README.md
```

---

## 二、后端设计

### 2.1 技术选型
- **框架**: Express.js
- **功能**: 提供静态文件服务 + 游戏状态保存（可选）

### 2.2 API 接口设计

| 接口 | 方法 | 功能 |
|------|------|------|
| `/` | GET | 返回游戏主页 |
| `/api/game/start` | POST | 初始化新游戏 |
| `/api/game/update` | POST | 更新游戏状态（可选） |
| `/api/game/over` | POST | 游戏结束，保存分数 |

### 2.3 核心代码结构

```javascript
// server/index.js
const express = require('express');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());

// 游戏路由
app.use('/api/game', require('./routes/game'));

app.listen(3000, () => {
  console.log('Neon Snake running on http://localhost:3000');
});
```

---

## 三、前端设计

### 3.1 HTML 结构

```html
<div class="game-container">
  <!-- 游戏头部信息 -->
  <div class="game-header">
    <div class="score-display">
      <span class="neon-text">SCORE</span>
      <span id="score">0</span>
    </div>
    <div class="high-score">
      <span class="neon-text">HIGH SCORE</span>
      <span id="highScore">0</span>
    </div>
  </div>

  <!-- 游戏画布 -->
  <canvas id="gameCanvas" width="600" height="600"></canvas>

  <!-- 控制按钮 -->
  <div class="controls">
    <button id="startBtn" class="neon-btn">START GAME</button>
    <button id="pauseBtn" class="neon-btn">PAUSE</button>
  </div>

  <!-- 游戏说明 -->
  <div class="instructions">
    <p>使用 <span class="key">↑</span> <span class="key">↓</span> <span class="key">←</span> <span class="key">→</span> 控制方向</p>
    <p>或使用 <span class="key">W</span> <span class="key">A</span> <span class="key">S</span> <span class="key">D</span> 键</p>
  </div>
</div>
```

### 3.2 霓虹赛博风格 CSS

**核心设计元素：**

| 元素 | 样式 |
|------|------|
| 背景色 | 深色 `#0a0a0a` 或 `#111` |
| 主色调 | 霓虹蓝 `#00f3ff`、霓虹粉 `#ff00ff`、霓虹绿 `#00ff00` |
| 发光效果 | `box-shadow` 和 `text-shadow` |
| 网格线 | 半透明青色网格 |
| 字体 | 等宽字体或科技感字体 |

**CSS 示例：**

```css
/* 霓虹文字效果 */
.neon-text {
  color: #00f3ff;
  text-shadow:
    0 0 5px #00f3ff,
    0 0 10px #00f3ff,
    0 0 20px #00f3ff,
    0 0 40px #00aaff;
}

/* 霓虹按钮 */
.neon-btn {
  background: transparent;
  border: 2px solid #ff00ff;
  color: #ff00ff;
  box-shadow:
    0 0 5px #ff00ff,
    0 0 10px #ff00ff,
    inset 0 0 5px #ff00ff;
  transition: all 0.3s;
}

.neon-btn:hover {
  background: #ff00ff;
  color: #000;
  box-shadow:
    0 0 10px #ff00ff,
    0 0 20px #ff00ff,
    0 0 40px #ff00ff;
}

/* 游戏画布边框 */
#gameCanvas {
  border: 2px solid #00f3ff;
  box-shadow:
    0 0 10px #00f3ff,
    0 0 20px #00f3ff,
    inset 0 0 20px rgba(0, 243, 255, 0.1);
}
```

---

## 四、游戏核心逻辑

### 4.1 游戏状态

```javascript
const GameState = {
  MENU: 'menu',       // 菜单状态
  PLAYING: 'playing', // 游戏中
  PAUSED: 'paused',   // 暂停
  GAMEOVER: 'gameover' // 游戏结束
};
```

### 4.2 蛇类 (Snake)

```javascript
class Snake {
  constructor(gridSize, cellSize) {
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.body = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    this.direction = { x: 1, y: 0 }; // 初始向右
    this.nextDirection = { x: 1, y: 0 };
    this.color = '#00f3ff'; // 霓虹蓝色
    this.headColor = '#ffffff';
  }

  // 移动
  move() {
    this.direction = { ...this.nextDirection };
    const head = this.body[0];
    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };
    this.body.unshift(newHead);
    this.body.pop();
  }

  // 生长
  grow() {
    const tail = this.body[this.body.length - 1];
    this.body.push({ ...tail });
  }

  // 检测碰撞
  checkCollision(gridSize) {
    const head = this.body[0];

    // 撞墙
    if (head.x < 0 || head.x >= gridSize ||
        head.y < 0 || head.y >= gridSize) {
      return true;
    }

    // 撞自己
    for (let i = 1; i < this.body.length; i++) {
      if (head.x === this.body[i].x && head.y === this.body[i].y) {
        return true;
      }
    }

    return false;
  }

  // 绘制
  draw(ctx) {
    // 绘制带发光效果的蛇
    this.body.forEach((segment, index) => {
      const x = segment.x * this.cellSize;
      const y = segment.y * this.cellSize;

      // 发光效果
      ctx.shadowColor = this.color;
      ctx.shadowBlur = index === 0 ? 15 : 10;

      ctx.fillStyle = index === 0 ? this.headColor : this.color;
      ctx.fillRect(
        x + 1,
        y + 1,
        this.cellSize - 2,
        this.cellSize - 2
      );
    });

    ctx.shadowBlur = 0; // 重置阴影
  }

  // 改变方向
  setDirection(x, y) {
    // 防止反向移动
    if (this.direction.x + x === 0 &&
        this.direction.y + y === 0) {
      return;
    }
    this.nextDirection = { x, y };
  }
}
```

### 4.3 食物类 (Food)

```javascript
class Food {
  constructor(gridSize, cellSize) {
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.position = { x: 0, y: 0 };
    this.color = '#ff00ff'; // 霓虹粉色
    this.spawn();
  }

  // 生成食物（避免生成在蛇身上）
  spawn(snakeBody = []) {
    let validPosition = false;
    while (!validPosition) {
      this.position = {
        x: Math.floor(Math.random() * this.gridSize),
        y: Math.floor(Math.random() * this.gridSize)
      };

      validPosition = !snakeBody.some(segment =>
        segment.x === this.position.x && segment.y === this.position.y
      );
    }
  }

  // 检测是否被吃到
  isEaten(snakeHead) {
    return snakeHead.x === this.position.x &&
           snakeHead.y === this.position.y;
  }

  // 绘制
  draw(ctx) {
    const x = this.position.x * this.cellSize;
    const y = this.position.y * this.cellSize;
    const center = this.cellSize / 2;

    // 发光效果
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 15;

    // 绘制圆形食物
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(x + center, y + center, center - 2, 0, Math.PI * 2);
    ctx.fill();

    // 内部高光
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + center - 2, y + center - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
  }
}
```

### 4.4 游戏主类 (Game)

```javascript
class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.gridSize = 30; // 30x30网格
    this.cellSize = this.canvas.width / this.gridSize;

    this.snake = new Snake(this.gridSize, this.cellSize);
    this.food = new Food(this.gridSize, this.cellSize);

    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('highScore')) || 0;
    this.state = GameState.MENU;
    this.gameLoop = null;
    this.speed = 100; // 毫秒

    this.bindEvents();
  }

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      const keyMap = {
        'ArrowUp': [0, -1], 'w': [0, -1], 'W': [0, -1],
        'ArrowDown': [0, 1], 's': [0, 1], 'S': [0, 1],
        'ArrowLeft': [-1, 0], 'a': [-1, 0], 'A': [-1, 0],
        'ArrowRight': [1, 0], 'd': [1, 0], 'D': [1, 0]
      };

      if (keyMap[e.key]) {
        e.preventDefault();
        const [x, y] = keyMap[e.key];
        this.snake.setDirection(x, y);
      }

      // 空格键暂停
      if (e.key === ' ') {
        e.preventDefault();
        this.togglePause();
      }
    });
  }

  start() {
    this.snake = new Snake(this.gridSize, this.cellSize);
    this.food = new Food(this.gridSize, this.cellSize);
    this.score = 0;
    this.state = GameState.PLAYING;
    this.updateScore();

    if (this.gameLoop) clearInterval(this.gameLoop);
    this.gameLoop = setInterval(() => this.update(), this.speed);
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      clearInterval(this.gameLoop);
    } else if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.gameLoop = setInterval(() => this.update(), this.speed);
    }
  }

  update() {
    if (this.state !== GameState.PLAYING) return;

    this.snake.move();

    // 检测碰撞
    if (this.snake.checkCollision(this.gridSize)) {
      this.gameOver();
      return;
    }

    // 检测吃食物
    if (this.food.isEaten(this.snake.body[0])) {
      this.snake.grow();
      this.score += 10;
      this.updateScore();
      this.food.spawn(this.snake.body);

      // 加速
      if (this.score % 50 === 0 && this.speed > 50) {
        this.speed -= 5;
        clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), this.speed);
      }
    }

    this.draw();
  }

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

  drawGrid() {
    this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
    this.ctx.lineWidth = 0.5;

    for (let i = 0; i <= this.gridSize; i++) {
      const pos = i * this.cellSize;
      this.ctx.beginPath();
      this.ctx.moveTo(pos, 0);
      this.ctx.lineTo(pos, this.canvas.height);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(0, pos);
      this.ctx.lineTo(this.canvas.width, pos);
      this.ctx.stroke();
    }
  }

  updateScore() {
    document.getElementById('score').textContent = this.score;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('highScore', this.highScore);
    }
    document.getElementById('highScore').textContent = this.highScore;
  }

  gameOver() {
    this.state = GameState.GAMEOVER;
    clearInterval(this.gameLoop);

    // 发送分数到后端
    this.saveScore();

    // 绘制游戏结束画面
    this.drawGameOver();
  }

  async saveScore() {
    try {
      await fetch('/api/game/over', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: this.score })
      });
    } catch (error) {
      console.error('Failed to save score:', error);
    }
  }

  drawGameOver() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ff00ff';
    this.ctx.font = 'bold 48px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.shadowBlur = 20;
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2);

    this.ctx.fillStyle = '#00f3ff';
    this.ctx.font = '24px monospace';
    this.ctx.shadowColor = '#00f3ff';
    this.ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 50);
    this.ctx.shadowBlur = 0;
  }
}
```

---

## 五、开发计划

| 阶段 | 任务 | 预计产出 |
|------|------|----------|
| **第1阶段** | 项目搭建 + 后端基础 | 目录结构、Express服务器、静态文件服务 |
| **第2阶段** | HTML结构 + 基础CSS | 页面框架、霓虹样式基础 |
| **第3阶段** | 游戏核心逻辑 | Snake、Food类，基础游戏功能 |
| **第4阶段** | 霓虹特效完善 | 完整的霓虹视觉效果、动画 |
| **第5阶段** | 测试优化 | 性能优化、兼容性测试 |

---

## 六、技术要点

### 6.1 Canvas 渲染优化
- 使用 `requestAnimationFrame` 优化动画
- 只重绘变化区域（可选）

### 6.2 霓虹效果实现
- 使用 `shadowBlur` 实现发光效果
- 使用半透明叠加实现光晕效果

### 6.3 响应式设计
- Canvas 自适应屏幕大小
- 移动端添加触摸控制（可选扩展）

---

## 七、后续扩展方向

1. **增加难度级别** - 简单/中等/困难
2. **添加音效** - 背景音乐、吃食物音效
3. **皮肤系统** - 不同颜色/样式的蛇和食物
4. **道具系统** - 加速、减速、穿墙等道具
5. **多人对战** - 使用 WebSocket 实现实时对战
6. **排行榜系统** - 后端数据库存储高分记录

---

## 八、启动命令

```bash
# 安装依赖
cd server
npm install express

# 启动服务器
node index.js

# 访问游戏
# 打开浏览器访问 http://localhost:3000
```

---

## 九、参考效果

最终游戏效果预览：

```
╔═══════════════════════════════════════╗
║   ╔═════════════════════════════╗     ║
║   │  HIGH: 500    SCORE: 120    │     ║
║   ╟─────────────────────────────╢     ║
║   │  ░░░░░░░░░░░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░░░░░░░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░░░▓▓▓░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░░░░░░░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░●░░░░░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░░░░░░░░░░░░░░░░░░░░░░ │     ║
║   │  ░░░░░░░░░░░░░░░░░░░░░░░░░░ │     ║
║   ╚═════════════════════════════╝     ║
║   [ START ]  [ PAUSE ]                ║
║   ↑↓←→ or WASD to move               ║
╚═══════════════════════════════════════╝
```

---

*方案完成日期：2025-02-03*
