/**
 * Food 类 - 食物定义
 */
class Food {
  constructor(gridSize, cellSize) {
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.position = { x: 0, y: 0 };
    this.color = '#ff00ff'; // 霓虹粉色
    this.secondaryColor = '#00ff00'; // 霓虹绿色（特殊食物）
    this.isSpecial = false; // 是否为特殊食物
    this.spawn();
  }

  /**
   * 生成食物
   * @param {Array} snakeBody - 蛇身坐标数组
   */
  spawn(snakeBody = []) {
    let validPosition = false;
    let attempts = 0;
    const maxAttempts = 100;

    while (!validPosition && attempts < maxAttempts) {
      this.position = {
        x: Math.floor(Math.random() * this.gridSize),
        y: Math.floor(Math.random() * this.gridSize)
      };

      validPosition = !snakeBody.some(segment =>
        segment.x === this.position.x && segment.y === this.position.y
      );

      attempts++;

      // 10% 概率生成特殊食物
      this.isSpecial = Math.random() < 0.1;
    }

    // 如果尝试多次仍无法找到有效位置，使用备选方案
    if (!validPosition) {
      for (let y = 0; y < this.gridSize && !validPosition; y++) {
        for (let x = 0; x < this.gridSize && !validPosition; x++) {
          const pos = { x, y };
          validPosition = !snakeBody.some(segment =>
            segment.x === pos.x && segment.y === pos.y
          );
          if (validPosition) {
            this.position = pos;
          }
        }
      }
    }
  }

  /**
   * 检测食物是否被吃到
   * @param {Object} snakeHead - 蛇头坐标
   * @returns {boolean} 是否被吃到
   */
  isEaten(snakeHead) {
    return snakeHead.x === this.position.x &&
           snakeHead.y === this.position.y;
  }

  /**
   * 获取食物分数
   * @returns {number} 食物分数
   */
  getScore() {
    return this.isSpecial ? 20 : 10;
  }

  /**
   * 绘制食物
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  draw(ctx) {
    const x = this.position.x * this.cellSize;
    const y = this.position.y * this.cellSize;
    const center = this.cellSize / 2;
    const color = this.isSpecial ? this.secondaryColor : this.color;

    // 发光效果
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;

    // 绘制圆形食物
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + center, y + center, center - 3, 0, Math.PI * 2);
    ctx.fill();

    // 内部高光
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + center - 2, y + center - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // 特殊食物添加脉冲动画效果
    if (this.isSpecial) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const pulseRadius = center - 3 + Math.sin(Date.now() / 100) * 3;
      ctx.arc(x + center, y + center, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
  }

  /**
   * 获取食物位置
   * @returns {Object} 食物坐标
   */
  getPosition() {
    return this.position;
  }

  /**
   * 设置食物位置（用于测试）
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   */
  setPosition(x, y) {
    this.position = { x, y };
  }
}

/**
 * Food 类扩展 - 多种食物类型
 */
class FoodManager {
  constructor(gridSize, cellSize) {
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.foods = [];
    this.maxFoods = 3;
  }

  /**
   * 生成食物
   * @param {Array} snakeBody - 蛇身坐标数组
   * @returns {Array} 食物数组
   */
  spawnFoods(snakeBody = []) {
    while (this.foods.length < this.maxFoods) {
      const food = new Food(this.gridSize, this.cellSize);
      food.spawn(snakeBody.concat(this.foods.map(f => f.getPosition())));
      this.foods.push(food);
    }
    return this.foods;
  }

  /**
   * 检测并处理吃食物
   * @param {Object} snakeHead - 蛇头坐标
   * @returns {number} 获得的分数
   */
  checkEat(snakeHead) {
    let totalScore = 0;

    for (let i = this.foods.length - 1; i >= 0; i--) {
      if (this.foods[i].isEaten(snakeHead)) {
        totalScore += this.foods[i].getScore();
        this.foods.splice(i, 1);
      }
    }

    return totalScore;
  }

  /**
   * 绘制所有食物
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  draw(ctx) {
    this.foods.forEach(food => food.draw(ctx));
  }

  /**
   * 获取所有食物
   * @returns {Array} 食物数组
   */
  getFoods() {
    return this.foods;
  }

  /**
   * 清除所有食物
   */
  clear() {
    this.foods = [];
  }
}
