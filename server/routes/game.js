const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// 高分记录文件路径
const SCORES_FILE = path.join(__dirname, '../../scores.json');

// 初始化高分记录文件
if (!fs.existsSync(SCORES_FILE)) {
  fs.writeFileSync(SCORES_FILE, JSON.stringify({ highScore: 0, scores: [] }, null, 2));
}

// 读取高分记录
function readScores() {
  try {
    const data = fs.readFileSync(SCORES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { highScore: 0, scores: [] };
  }
}

// 保存高分记录
function saveScores(data) {
  try {
    fs.writeFileSync(SCORES_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Failed to save scores:', error);
    return false;
  }
}

/**
 * POST /api/game/start
 * 初始化新游戏
 */
router.post('/start', (req, res) => {
  const { playerId } = req.body;

  const scores = readScores();

  const gameSession = {
    sessionId: Date.now().toString(),
    playerId: playerId || 'anonymous',
    startTime: new Date().toISOString(),
    initialHighScore: scores.highScore
  };

  res.json({
    success: true,
    session: gameSession,
    highScore: scores.highScore
  });
});

/**
 * POST /api/game/update
 * 更新游戏状态（可选功能，用于实时同步）
 */
router.post('/update', (req, res) => {
  const { sessionId, score, length } = req.body;

  // 简单的状态更新确认
  // 后续可扩展为实时状态同步
  res.json({
    success: true,
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/game/over
 * 游戏结束，保存分数
 */
router.post('/over', (req, res) => {
  const { score, playerId, sessionId } = req.body;

  if (typeof score !== 'number' || score < 0) {
    return res.status(400).json({
      success: false,
      error: 'Invalid score'
    });
  }

  const scores = readScores();

  // 更新最高分
  const isNewHighScore = score > scores.highScore;
  if (isNewHighScore) {
    scores.highScore = score;
  }

  // 添加到分数记录（保留最近10条）
  scores.scores.unshift({
    score,
    playerId: playerId || 'anonymous',
    sessionId,
    timestamp: new Date().toISOString()
  });

  // 只保留最近10条记录
  if (scores.scores.length > 10) {
    scores.scores = scores.scores.slice(0, 10);
  }

  // 保存到文件
  const saved = saveScores(scores);

  res.json({
    success: saved,
    score,
    highScore: scores.highScore,
    isNewHighScore
  });
});

/**
 * GET /api/game/highscore
 * 获取当前最高分
 */
router.get('/highscore', (req, res) => {
  const scores = readScores();
  res.json({
    success: true,
    highScore: scores.highScore,
    recentScores: scores.scores.slice(0, 5)
  });
});

module.exports = router;
