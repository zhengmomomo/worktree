const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../public')));

// 游戏路由
app.use('/api/game', require('./routes/game'));

// 主页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 启动服务器
app.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════╗');
  console.log('║                                       ║');
  console.log('║       NEON SNAKE GAME SERVER          ║');
  console.log('║                                       ║');
  console.log('╚═══════════════════════════════════════╝');
  console.log('');
  console.log(`  Server running on: http://localhost:${PORT}`);
  console.log('  Press Ctrl+C to stop');
  console.log('');
});
