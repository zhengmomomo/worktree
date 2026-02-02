# Neon Snake - 霓虹贪吃蛇

一个具有霓虹赛博朋克风格的经典贪吃蛇游戏。

## 技术栈

- **前端**: HTML5 Canvas + CSS3 + JavaScript (ES6+)
- **后端**: Node.js + Express.js
- **风格**: 霓虹赛博朋克

## 功能特性

- 经典贪吃蛇游戏玩法
- 霓虹发光视觉效果
- 本地最高分存储
- 实时排行榜系统
- 游戏暂停/继续功能
- 随分数增加自动加速
- 特殊食物（额外加分）

## 安装运行

```bash
# 进入服务器目录
cd server

# 安装依赖
npm install

# 启动服务器
npm start

# 或使用 nodemon 自动重启
npm run dev
```

然后在浏览器中访问 http://localhost:3000

## 游戏控制

| 按键 | 功能 |
|------|------|
| ↑ ↓ ← → | 控制蛇的方向 |
| W A S D | 控制蛇的方向 |
| SPACE | 暂停/继续游戏 |
| ENTER | 开始游戏 |

## 游戏规则

1. 吃到食物得10分（特殊食物20分）
2. 每50分游戏速度加快
3. 撞墙或撞到自己游戏结束
4. 分数自动保存到本地和服务器

## 项目结构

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

## API 接口

| 接口 | 方法 | 功能 |
|------|------|------|
| `/` | GET | 返回游戏主页 |
| `/api/game/start` | POST | 初始化新游戏 |
| `/api/game/over` | POST | 游戏结束，保存分数 |
| `/api/game/leaderboard` | GET | 获取排行榜 |

## 后续扩展

- [ ] 添加难度级别选择
- [ ] 添加背景音乐和音效
- [ ] 添加皮肤系统
- [ ] 添加道具系统
- [ ] 添加移动端触摸控制
- [ ] 多人对战模式

## 开发日期

2025-02-03
