function initGame() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  generatePath();
  initEventListeners();
  updateEncyclopedia();
  
  requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
  if (!gameData.lastTime) gameData.lastTime = timestamp;
  gameData.deltaTime = (timestamp - gameData.lastTime) / 1000;
  gameData.lastTime = timestamp;
  
  ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
  
  switch (gameData.gameState) {
    case 'game':
      updateGame();
      renderGame();
      break;
  }
  
  requestAnimationFrame(gameLoop);
}

function updateGame() {
  if (gameData.isGameOver || gameData.isVictory) return;
  
  gameData.coreHealTimer = (gameData.coreHealTimer || 0) + gameData.deltaTime;
  if (gameData.coreHealth < 100 && gameData.coreHealTimer >= 10) {
    gameData.coreHealth = Math.min(100, gameData.coreHealth + 1);
    gameData.coreHealTimer = 0;
    updateGameInfo();
    
    const endPoint = gameData.path[gameData.path.length - 1];
    showFloatingText(endPoint.x, endPoint.y, '+1', '#10B981', 1);
  }
  
  gameData.uiUpdateTimer = (gameData.uiUpdateTimer || 0) + gameData.deltaTime;
  if (gameData.uiUpdateTimer >= 0.1) {
    if (gameData.selectedTower && !towerInfoScreen.classList.contains('hidden')) {
      showTowerInfo(gameData.selectedTower);
    }
    gameData.uiUpdateTimer = 0;
  }
  
  if (gameData.isWaveActive && gameData.monsters.length === 0) {
    gameData.isWaveActive = false;
    gameData.waveStartTime = Date.now();
    
    if (gameData.currentWave === gameData.waveSettings.bossWave) {
      gameData.isVictory = true;
      changeGameState('victory');
      return;
    }
    
    gameData.currentWave++;
  }
  
  if (!gameData.isWaveActive && Date.now() - gameData.waveStartTime >= gameData.waveDelay) {
    startWave();
  }
  
  updateTowers();
  updateMonsters();
  updateProjectiles();
  updateExplosions();
  updateEffects();
  updateFloatingTexts();
  
  if (gameData.coreHealth <= 0) {
    gameData.isGameOver = true;
    changeGameState('game-over');
  }
}