/**
 * Snake 类 - 蛇的定义
 */
class Snake {
  constructor(gridSize, cellSize) {
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.reset();
  }

  /**
   * 重置蛇的状态
   */
  reset() {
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

  /**
   * 移动蛇
   */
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

  /**
   * 蛇生长
   */
  grow() {
    const tail = this.body[this.body.length - 1];
    this.body.push({ ...tail });
  }

  /**
   * 检测碰撞
   * @returns {boolean} 是否发生碰撞
   */
  checkCollision() {
    const head = this.body[0];

    // 撞墙检测
    if (head.x < 0 || head.x >= this.gridSize ||
        head.y < 0 || head.y >= this.gridSize) {
      return 'wall';
    }

    // 撞自己检测
    for (let i = 1; i < this.body.length; i++) {
      if (head.x === this.body[i].x && head.y === this.body[i].y) {
        return 'self';
      }
    }

    return null;
  }

  /**
   * 改变方向
   * @param {number} x - X方向向量
   * @param {number} y - Y方向向量
   */
  setDirection(x, y) {
    // 防止反向移动
    if (this.direction.x + x === 0 &&
        this.direction.y + y === 0) {
      return false;
    }
    this.nextDirection = { x, y };
    return true;
  }

  /**
   * 绘制蛇
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  draw(ctx) {
    this.body.forEach((segment, index) => {
      const x = segment.x * this.cellSize;
      const y = segment.y * this.cellSize;

      // 发光效果
      ctx.shadowColor = this.color;
      ctx.shadowBlur = index === 0 ? 15 : 10;

      // 绘制蛇身
      ctx.fillStyle = index === 0 ? this.headColor : this.color;
      ctx.fillRect(
        x + 1,
        y + 1,
        this.cellSize - 2,
        this.cellSize - 2
      );

      // 蛇头添加眼睛效果
      if (index === 0) {
        this.drawEyes(ctx, x, y);
      }
    });

    ctx.shadowBlur = 0; // 重置阴影
  }

  /**
   * 绘制蛇眼睛
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   * @param {number} x - 蛇头X坐标
   * @param {number} y - 蛇头Y坐标
   */
  drawEyes(ctx, x, y) {
    const eyeSize = 3;
    const eyeOffset = this.cellSize / 4;

    let eye1X, eye1Y, eye2X, eye2Y;

    // 根据方向调整眼睛位置
    if (this.direction.x === 1) { // 向右
      eye1X = x + this.cellSize - eyeOffset - eyeSize;
      eye1Y = y + eyeOffset;
      eye2X = x + this.cellSize - eyeOffset - eyeSize;
      eye2Y = y + this.cellSize - eyeOffset - eyeSize;
    } else if (this.direction.x === -1) { // 向左
      eye1X = x + eyeOffset;
      eye1Y = y + eyeOffset;
      eye2X = x + eyeOffset;
      eye2Y = y + this.cellSize - eyeOffset - eyeSize;
    } else if (this.direction.y === -1) { // 向上
      eye1X = x + eyeOffset;
      eye1Y = y + eyeOffset;
      eye2X = x + this.cellSize - eyeOffset - eyeSize;
      eye2Y = y + eyeOffset;
    } else { // 向下
      eye1X = x + eyeOffset;
      eye1Y = y + this.cellSize - eyeOffset - eyeSize;
      eye2X = x + this.cellSize - eyeOffset - eyeSize;
      eye2Y = y + this.cellSize - eyeOffset - eyeSize;
    }

    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(eye1X + eyeSize/2, eye1Y + eyeSize/2, eyeSize, 0, Math.PI * 2);
    ctx.arc(eye2X + eyeSize/2, eye2Y + eyeSize/2, eyeSize, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 获取蛇头位置
   * @returns {Object} 蛇头坐标
   */
  getHead() {
    return this.body[0];
  }

  /**
   * 获取蛇身（不包括头）
   * @returns {Array} 蛇身坐标数组
   */
  getBody() {
    return this.body;
  }

  /**
   * 获取蛇的长度
   * @returns {number} 蛇的长度
   */
  getLength() {
    return this.body.length;
  }
}
