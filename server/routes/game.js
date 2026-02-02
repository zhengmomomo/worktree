const express = require('express');
const router = express.Router();

// 游戏分数存储（内存中，重启会丢失）
let highScores = [
  { score: 500, date: new Date().toISOString() },
  { score: 300, date: new Date().toISOString() },
  { score: 100, date: new Date().toISOString() }
];

// 初始化新游戏
router.post('/start', (req, res) => {
  res.json({
    success: true,
    message: 'Game started',
    gridSize: 30,
    initialSpeed: 100
  });
});

// 更新游戏状态（预留接口）
router.post('/update', (req, res) => {
  const { score, gameState } = req.body;
  res.json({
    success: true,
    message: 'State updated'
  });
});

// 游戏结束，保存分数
router.post('/over', (req, res) => {
  const { score } = req.body;

  if (typeof score === 'number') {
    highScores.push({
      score: score,
      date: new Date().toISOString()
    });

    // 保留前10名
    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 10);
  }

  res.json({
    success: true,
    message: 'Score saved',
    highScores: highScores
  });
});

// 获取排行榜
router.get('/leaderboard', (req, res) => {
  res.json({
    success: true,
    highScores: highScores
  });
});

module.exports = router;
