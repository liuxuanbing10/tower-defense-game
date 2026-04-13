const menuScreen = document.getElementById('menu-screen');
const difficultyScreen = document.getElementById('difficulty-screen');
const adminPasswordScreen = document.getElementById('admin-password-screen');
const adminScreen = document.getElementById('admin-screen');
const encyclopediaScreen = document.getElementById('encyclopedia-screen');
const gameScreen = document.getElementById('game-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const victoryScreen = document.getElementById('victory-screen');
const towerInfoScreen = document.getElementById('tower-info-screen');

const adminPasswordInput = document.getElementById('admin-password');
const towersTableBody = document.getElementById('towers-table-body');
const monstersTableBody = document.getElementById('monsters-table-body');
const towersEncyclopedia = document.getElementById('towers-encyclopedia');
const monstersEncyclopedia = document.getElementById('monsters-encyclopedia');
const towerSelection = document.getElementById('tower-selection');

const difficultyDisplay = document.getElementById('difficulty-display');
const waveDisplay = document.getElementById('wave-display');
const moneyDisplay = document.getElementById('money-display');
const coreHealthDisplay = document.getElementById('core-health-display');
const waveNotification = document.getElementById('wave-notification');
const bossHealthBar = document.getElementById('boss-health-bar');
const bossHealthFill = document.getElementById('boss-health-fill');
const bossHealthText = document.getElementById('boss-health-text');
const wavesSurvived = document.getElementById('waves-survived');

const towerInfoName = document.getElementById('tower-info-name');
const towerInfoLevel = document.getElementById('tower-info-level');
const towerInfoRange = document.getElementById('tower-info-range');
const towerInfoDamage = document.getElementById('tower-info-damage');
const towerInfoFireRate = document.getElementById('tower-info-fire-rate');
const towerInfoSpecial = document.getElementById('tower-info-special');
const upgradeCost = document.getElementById('upgrade-cost');
const sellAmount = document.getElementById('sell-amount');

function initEventListeners() {
  const towerSelectionToggle = document.getElementById('tower-selection-toggle');
  if (towerSelectionToggle) {
    towerSelectionToggle.addEventListener('click', () => {
      toggleTowerSelection();
      soundManager.playSound('buttonClickSound');
    });
  }

  document.getElementById('start-game').addEventListener('click', () => {
    changeGameState('difficulty');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('encyclopedia').addEventListener('click', () => {
    changeGameState('encyclopedia');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('admin-mode').addEventListener('click', () => {
    changeGameState('admin-password');
    soundManager.playSound('buttonClickSound');
  });

  document.querySelectorAll('.difficulty-button').forEach(button => {
    button.addEventListener('click', () => {
      const difficulty = button.dataset.difficulty;
      startGame(difficulty);
      soundManager.playSound('buttonClickSound');
    });
  });

  document.getElementById('back-from-difficulty').addEventListener('click', () => {
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('back-from-password').addEventListener('click', () => {
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('back-from-admin').addEventListener('click', () => {
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('back-from-encyclopedia').addEventListener('click', () => {
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('check-password').addEventListener('click', () => {
    checkAdminPassword();
    soundManager.playSound('buttonClickSound');
  });

  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-content').forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(`${tab.dataset.tab}-content`).classList.add('active');
    });
  });

  document.getElementById('save-admin-settings').addEventListener('click', saveAdminSettings);

  document.querySelectorAll('.encyclopedia-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.encyclopedia-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.encyclopedia-content').forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(`${tab.dataset.tab}-encyclopedia`).classList.add('active');
    });
  });

  gameCanvas.addEventListener('click', handleCanvasClick);
  gameCanvas.addEventListener('mousemove', handleCanvasMouseMove);

  document.getElementById('upgrade-tower').addEventListener('click', () => {
    upgradeTower();
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('sell-tower').addEventListener('click', sellTower);
  document.getElementById('close-tower-info').addEventListener('click', () => {
    document.getElementById('tower-info-screen').classList.add('hidden');
    gameData.selectedTower = null;
  });

  document.getElementById('restart-game').addEventListener('click', () => {
    resetGame();
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });

  document.getElementById('victory-restart').addEventListener('click', () => {
    resetGame();
    changeGameState('menu');
    soundManager.playSound('buttonClickSound');
  });
}

function toggleTowerSelection() {
  const container = document.getElementById('tower-selection-container');
  const toggleIcon = document.getElementById('toggle-icon');
  const towerSelection = document.getElementById('tower-selection');
  
  if (container.classList.contains('tower-selection-collapsed')) {
    container.classList.remove('tower-selection-collapsed');
    container.style.width = '220px';
    toggleIcon.className = 'fa fa-chevron-left';
  } else {
    container.classList.add('tower-selection-collapsed');
    container.style.width = '30px';
    toggleIcon.className = 'fa fa-chevron-right';
  }
}

function changeGameState(state) {
  gameData.gameState = state;
  
  menuScreen.classList.add('hidden');
  difficultyScreen.classList.add('hidden');
  adminPasswordScreen.classList.add('hidden');
  adminScreen.classList.add('hidden');
  encyclopediaScreen.classList.add('hidden');
  gameScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
  towerInfoScreen.classList.add('hidden');
  
  switch (state) {
    case 'menu':
      menuScreen.classList.remove('hidden');
      break;
    case 'difficulty':
      difficultyScreen.classList.remove('hidden');
      break;
    case 'admin-password':
      adminPasswordScreen.classList.remove('hidden');
      adminPasswordInput.value = '';
      break;
    case 'admin':
      adminScreen.classList.remove('hidden');
      updateAdminTables();
      break;
    case 'encyclopedia':
      encyclopediaScreen.classList.remove('hidden');
      break;
    case 'game':
      gameScreen.classList.remove('hidden');
      break;
    case 'game-over':
      gameOverScreen.classList.remove('hidden');
      wavesSurvived.textContent = gameData.currentWave - 1;
      
      soundManager.pauseBackgroundMusic();
      soundManager.playSound('gameOverSound');
      break;
    case 'victory':
      victoryScreen.classList.remove('hidden');
      
      soundManager.pauseBackgroundMusic();
      soundManager.playSound('victorySound');
      
      if (gameData.difficulty === 'hell' && gameData.coreHealth === gameData.maxCoreHealth) {
        const victoryMessage = document.getElementById('victory-message');
        const adminPasswordMessage = document.createElement('div');
        adminPasswordMessage.className = 'mt-4 p-4 bg-yellow-100 border border-yellow-400 rounded-md';
        adminPasswordMessage.innerHTML = `
          <p class="text-xl font-bold text-yellow-800">恭喜！你解锁了管理员模式！</p>
          <p class="mt-2 text-yellow-700">管理员密码：<span class="font-mono font-bold">taochenhaoshuai</span></p>
          <p class="mt-2 text-sm text-yellow-600">在主菜单点击"管理员模式"，输入密码即可进入。</p>
        `;
        victoryMessage.parentNode.insertBefore(adminPasswordMessage, victoryMessage.nextSibling);
      }
      break;
  }
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}

console.log('taochenhaoshuai hash:', simpleHash('taochenhaoshuai'));

function checkAdminPassword() {
  const password = adminPasswordInput.value.trim();
  if (simpleHash(password) === 1189639810) {
    gameData.isAdminMode = true;
    changeGameState('admin');
  } else {
    console.log('输入密码的哈希值:', simpleHash(password));
    alert('密码错误！');
  }
}

function updateAdminTables() {
  towersTableBody.innerHTML = '';
  monstersTableBody.innerHTML = '';
  
  gameData.towerTypes.forEach(tower => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${tower.name}</td>
      <td><input type="number" value="${tower.range}" data-property="range" data-id="${tower.id}"></td>
      <td><input type="number" value="${tower.damage}" data-property="damage" data-id="${tower.id}"></td>
      <td><input type="number" step="0.1" value="${tower.fireRate}" data-property="fireRate" data-id="${tower.id}"></td>
      <td><input type="number" value="${tower.price}" data-property="price" data-id="${tower.id}"></td>
    `;
    towersTableBody.appendChild(row);
  });
  
  gameData.monsterTypes.forEach(monster => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${monster.name}</td>
      <td><input type="number" value="${monster.health}" data-property="health" data-id="${monster.id}"></td>
      <td><input type="number" step="0.1" value="${monster.speed}" data-property="speed" data-id="${monster.id}"></td>
      <td><input type="number" value="${monster.coreDamage}" data-property="coreDamage" data-id="${monster.id}"></td>
    `;
    monstersTableBody.appendChild(row);
  });
  
  document.querySelectorAll('#towers-table-body input, #monsters-table-body input').forEach(input => {
    input.addEventListener('change', updateAdminValue);
  });
}

function updateAdminValue(event) {
  const input = event.target;
  const id = input.dataset.id;
  const property = input.dataset.property;
  const value = parseFloat(input.value);
  
  if (input.closest('#towers-table-body')) {
    const tower = gameData.towerTypes.find(t => t.id === id);
    if (tower) {
      tower[property] = value;
    }
  } else if (input.closest('#monsters-table-body')) {
    const monster = gameData.monsterTypes.find(m => m.id === id);
    if (monster) {
      monster[property] = value;
    }
  }
}

function saveAdminSettings() {
  updateEncyclopedia();
  alert('设置已保存！');
}

function updateEncyclopedia() {
  towersEncyclopedia.innerHTML = '';
  monstersEncyclopedia.innerHTML = '';
  
  gameData.towerTypes.forEach(tower => {
    const item = document.createElement('div');
    item.className = 'encyclopedia-item';
    item.innerHTML = `
      <h3>${tower.name}</h3>
      <p><strong>射程:</strong> ${tower.range} 格</p>
      <p><strong>伤害:</strong> ${tower.damage}</p>
      <p><strong>攻击间隔:</strong> ${tower.fireRate} 秒</p>
      <p><strong>价格:</strong> ${tower.price} 金钱</p>
      <p><strong>特殊效果:</strong> <span class="special">${tower.special}</span></p>
    `;
    towersEncyclopedia.appendChild(item);
  });
  
  gameData.monsterTypes.forEach(monster => {
    const item = document.createElement('div');
    item.className = 'encyclopedia-item';
    item.innerHTML = `
      <h3>${monster.name}</h3>
      <p><strong>血量:</strong> ${monster.health}</p>
      <p><strong>移动速度:</strong> ${monster.speed} 秒/格</p>
      <p><strong>核心伤害:</strong> ${monster.coreDamage}</p>
      <p><strong>特殊效果:</strong> <span class="special">${monster.special}</span></p>
    `;
    monstersEncyclopedia.appendChild(item);
  });
}

function startGame(difficulty) {
  resetGame();
  
  gameData.difficulty = difficulty;
  gameData.money = gameData.difficultySettings[difficulty].initialMoney;
  
  updateGameInfo();
  generateTowerSelection();
  changeGameState('game');
  startWave();
}

function resetGame() {
  gameData.currentWave = 1;
  gameData.coreHealth = 100;
  gameData.isGameOver = false;
  gameData.isVictory = false;
  gameData.isWaveActive = false;
  gameData.waveStartTime = 0;
  gameData.currentBoss = null;
  
  gameData.towers = [];
  gameData.monsters = [];
  gameData.projectiles = [];
  gameData.explosions = [];
  gameData.effects = [];
  gameData.floatingTexts = [];
  
  gameData.blockedCells.clear();
  generatePath();
  
  if (!gameData.isAdminMode) {
    gameData.towerTypes = JSON.parse(JSON.stringify(initialTowerTypes));
    gameData.monsterTypes = JSON.parse(JSON.stringify(initialMonsterTypes));
  }
  
  updateEncyclopedia();
}

function generatePath() {
  gameData.path = [];
  
  for (let x = 0; x < 5; x++) {
    gameData.path.push({ x, y: 0 });
  }
  
  for (let y = 1; y < 3; y++) {
    gameData.path.push({ x: 4, y });
  }
  
  for (let x = 5; x < 9; x++) {
    gameData.path.push({ x, y: 2 });
  }
  
  for (let y = 3; y < 6; y++) {
    gameData.path.push({ x: 8, y });
  }
  
  for (let x = 7; x >= 3; x--) {
    gameData.path.push({ x, y: 5 });
  }
  
  for (let y = 6; y < 9; y++) {
    gameData.path.push({ x: 3, y });
  }
  
  for (let x = 4; x < 14; x++) {
    gameData.path.push({ x, y: 8 });
  }
  
  for (let y = 9; y < 11; y++) {
    gameData.path.push({ x: 13, y });
  }
  
  for (let x = 14; x < gameData.gridSize.width; x++) {
    gameData.path.push({ x, y: 10 });
  }
  
  const startX = gameData.path[0].x;
  const startY = gameData.path[0].y;
  for (let x = startX - 1; x <= startX + 1; x++) {
    for (let y = startY - 1; y <= startY + 1; y++) {
      if (x >= 0 && x < gameData.gridSize.width && y >= 0 && y < gameData.gridSize.height) {
        gameData.blockedCells.add(`${x},${y}`);
      }
    }
  }
  
  const endPoint = gameData.path[gameData.path.length - 1];
  const endX = endPoint.x;
  const endY = endPoint.y;
  for (let x = endX - 1; x <= endX + 1; x++) {
    for (let y = endY - 1; y <= endY + 1; y++) {
      if (x >= 0 && x < gameData.gridSize.width && y >= 0 && y < gameData.gridSize.height) {
        gameData.blockedCells.add(`${x},${y}`);
      }
    }
  }
  
  gameData.path.forEach(point => {
    gameData.blockedCells.add(`${point.x},${point.y}`);
  });
}

function generateTowerSelection() {
  towerSelection.innerHTML = '';
  
  gameData.towerTypes.forEach(tower => {
    const towerOption = document.createElement('div');
    towerOption.className = 'tower-option';
    towerOption.dataset.id = tower.id;
    towerOption.innerHTML = `
      <h3>${tower.name}</h3>
      <p>价格: ${tower.price} 金钱</p>
      <p>伤害: ${tower.damage}</p>
      <p>攻击间隔: ${tower.fireRate} 秒</p>
      <p>射程: ${tower.range} 格</p>
    `;
    
    towerOption.addEventListener('click', () => {
      document.querySelectorAll('.tower-option').forEach(option => {
        option.classList.remove('selected');
      });
      
      towerOption.classList.add('selected');
      gameData.selectedTower = tower.id;
    });
    
    towerSelection.appendChild(towerOption);
  });
}

function startWave() {
  waveDisplay.textContent = `波数: ${gameData.currentWave}/${gameData.waveSettings.maxBaseWave}`;
  
  waveNotification.textContent = `第${gameData.currentWave}波`;
  waveNotification.classList.add('show');
  setTimeout(() => {
    waveNotification.classList.remove('show');
  }, 2000);
  
  gameData.isWaveActive = true;
  gameData.waveStartTime = Date.now();
  
  generateMonsters();
}

function generateMonsters() {
  gameData.monsters = [];
  
  let availableMonsters;
  if (gameData.currentWave <= 10) {
    availableMonsters = gameData.waveSettings.baseMonsters;
  } else {
    availableMonsters = gameData.waveSettings.allMonsters;
  }
  
  let waveMultiplier = 1;
  let monsterCountMultiplier = 1;
  let eliteMonsterChance = 0;
  
  if (gameData.waveSettings.endlessMode) {
    const waveOffset = Math.max(0, gameData.currentWave - gameData.waveSettings.maxBaseWave);
    waveMultiplier = 1 + waveOffset * gameData.waveSettings.monsterHealthMultiplierPerWave;
    monsterCountMultiplier = 1 + waveOffset * gameData.waveSettings.monsterCountMultiplierPerWave;
    eliteMonsterChance = waveOffset * gameData.waveSettings.eliteMonsterChancePerWave;
    
    if (gameData.currentWave === gameData.waveSettings.maxBaseWave + 1) {
      showFloatingText(gameData.gridSize.width / 2, gameData.gridSize.height / 2, '无尽模式开启！', '#F59E0B', 3);
    }
  }
  
  let monsterCount = Math.min(5 + gameData.currentWave * 2, 50);
  
  if (gameData.waveSettings.endlessMode) {
    monsterCount = Math.min(Math.floor(monsterCount * monsterCountMultiplier), gameData.waveSettings.maxMonsterCount);
  }
  
  const monstersByType = {};
  availableMonsters.forEach(type => {
    monstersByType[type] = [];
  });
  
  const waveFactor = Math.min(1, gameData.currentWave / 50);
  
  for (let i = 0; i < monsterCount; i++) {
    let monsterType;
    
    if (gameData.currentWave <= 10) {
      const rand = Math.random();
      if (rand < 0.6) {
        monsterType = 'normal';
      } else if (rand < 0.85) {
        monsterType = 'fast';
      } else {
        monsterType = 'heavy';
      }
    } else {
      const rand = Math.random();
      if (rand < 0.25) {
        monsterType = 'normal';
      } else if (rand < 0.45) {
        monsterType = 'fast';
      } else if (rand < 0.6) {
        monsterType = 'heavy';
      } else if (rand < 0.7) {
        monsterType = 'shield';
      } else if (rand < 0.78) {
        monsterType = 'healer';
      } else if (rand < 0.85) {
        monsterType = 'drone';
      } else if (rand < 0.9) {
        monsterType = 'bomber';
      } else if (rand < 0.94) {
        monsterType = 'mech';
      } else if (rand < 0.97) {
        monsterType = 'thief';
      } else {
        const rareTypes = ['charger', 'assassin', 'reaper', 'ice-mage'];
        monsterType = rareTypes[Math.floor(Math.random() * rareTypes.length)];
      }
    }
    
    const monsterData = gameData.monsterTypes.find(m => m.id === monsterType);
    
    const difficulty = gameData.difficultySettings[gameData.difficulty];
    let currentWaveMultiplier = 1 + gameData.currentWave * 0.1;
    
    if (gameData.waveSettings.endlessMode) {
      currentWaveMultiplier = waveMultiplier;
    }
    
    let health = monsterData.health * difficulty.monsterHealthMultiplier * currentWaveMultiplier;
    let speed = monsterData.speed * difficulty.monsterSpeedMultiplier;
    let coreDamage = monsterData.coreDamage * difficulty.monsterCoreDamageMultiplier;
    
    if (gameData.waveSettings.endlessMode) {
      const waveOffset = Math.max(0, gameData.currentWave - gameData.waveSettings.maxBaseWave);
      speed *= 1 + waveOffset * gameData.waveSettings.monsterSpeedMultiplierPerWave;
    }
    
    let isElite = false;
    if (gameData.waveSettings.endlessMode && Math.random() < eliteMonsterChance) {
      isElite = true;
      health *= gameData.waveSettings.eliteMonsterHealthMultiplier;
      speed *= gameData.waveSettings.eliteMonsterSpeedMultiplier;
      coreDamage *= 2;
    }
    
    const monster = {
      id: `monster-${Date.now()}-${i}`,
      type: monsterType,
      name: isElite ? `精英${monsterData.name}` : monsterData.name,
      health: health,
      maxHealth: health,
      speed: speed,
      coreDamage: coreDamage,
      position: { x: gameData.path[0].x, y: gameData.path[0].y },
      pathIndex: 0,
      progress: 0,
      isFlying: monsterType === 'drone',
      isStunned: false,
      isSlowed: false,
      slowDuration: 0,
      isElite: isElite,
      reward: isElite ? Math.floor(monsterData.reward * gameData.waveSettings.eliteMonsterRewardMultiplier) : monsterData.reward,
      isInvulnerable: false,
      invulnerableDuration: 0,
      isBomberActivated: false,
      bomberTimer: 3 + Math.random() * 4,
      healerTimer: 0,
      reaperTimer: 0,
      iceMageTimer: 0
    };
    
    monstersByType[monsterType].push(monster);
  }
  
  const monsterQueues = [];
  availableMonsters.forEach(type => {
    if (monstersByType[type].length > 0) {
      monsterQueues.push({
        type: type,
        queue: [...monstersByType[type]],
        interval: 300 + Math.random() * 200
      });
    }
  });
  
  let globalTimer = 0;
  const interval = 100;
  
  function spawnNextMonster() {
    let spawned = false;
    
    monsterQueues.forEach(queue => {
      if (queue.queue.length > 0 && globalTimer % Math.round(queue.interval / interval) === 0) {
        const monster = queue.queue.shift();
        gameData.monsters.push(monster);
        spawned = true;
      }
    });
    
    globalTimer++;
    
    const remainingMonsters = monsterQueues.reduce((total, queue) => total + queue.queue.length, 0);
    if (remainingMonsters > 0) {
      setTimeout(spawnNextMonster, interval);
    }
  }
  
  if (monsterQueues.length > 0) {
    spawnNextMonster();
  }
}

function handleCanvasClick(event) {
  if (gameData.gameState !== 'game' || gameData.isGameOver || gameData.isVictory) return;
  
  const rect = gameCanvas.getBoundingClientRect();
  const scaleX = gameCanvas.width / rect.width;
  const scaleY = gameCanvas.height / rect.height;
  
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  
  const gridX = Math.floor((x - gameData.gridOffset.x) / gameData.cellSize);
  const gridY = Math.floor((y - gameData.gridOffset.y) / gameData.cellSize);
  
  if (gridX >= 0 && gridX < gameData.gridSize.width && gridY >= 0 && gridY < gameData.gridSize.height) {
    if (gameData.isHowitzerTargeting && gameData.selectedHowitzer) {
      handleHowitzerTargetSelection(gridX, gridY);
      return;
    }
    
    const clickedTower = gameData.towers.find(tower => tower.position.x === gridX && tower.position.y === gridY);
    if (clickedTower) {
      showTowerInfo(clickedTower);
      return;
    }
    
    if (gameData.selectedTower && typeof gameData.selectedTower === 'string') {
      placeTower(gridX, gridY);
    }
  }
}

function handleHowitzerTargetSelection(gridX, gridY) {
  if (gameData.selectedTargetCell && 
      gameData.selectedTargetCell.x === gridX && 
      gameData.selectedTargetCell.y === gridY) {
    fireHowitzer(gameData.selectedHowitzer, gridX, gridY);
    
    gameData.isHowitzerTargeting = false;
    gameData.selectedHowitzer = null;
    gameData.selectedTargetCell = null;
  } else {
    gameData.selectedTargetCell = { x: gridX, y: gridY };
    showFloatingText(gridX, gridY, '点击确认发射', '#F59E0B', 2);
  }
}

function fireHowitzer(tower, targetX, targetY) {
  tower.cooldown = tower.fireRate;
  
  const projectile = {
    type: 'howitzer',
    towerType: 'howitzer',
    damage: tower.damage,
    position: { ...tower.position },
    target: { x: targetX, y: targetY },
    speed: 3,
    tower: tower
  };
  
  gameData.projectiles.push(projectile);
  showFloatingText(tower.position.x, tower.position.y, '发射！', '#F59E0B');
}

function handleCanvasMouseMove(event) {
  if (gameData.gameState !== 'game' || gameData.isGameOver || gameData.isVictory) {
    gameData.selectedCell = null;
    return;
  }
  
  const rect = gameCanvas.getBoundingClientRect();
  const scaleX = gameCanvas.width / rect.width;
  const scaleY = gameCanvas.height / rect.height;
  
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  
  const gridX = Math.floor((x - gameData.gridOffset.x) / gameData.cellSize);
  const gridY = Math.floor((y - gameData.gridOffset.y) / gameData.cellSize);
  
  if (gridX >= 0 && gridX < gameData.gridSize.width && gridY >= 0 && gridY < gameData.gridSize.height) {
    gameData.selectedCell = { x: gridX, y: gridY };
  } else {
    gameData.selectedCell = null;
  }
}

function placeTower(x, y) {
  if (gameData.blockedCells.has(`${x},${y}`)) {
    showFloatingText(x, y, '禁止放置！', '#EF4444');
    return;
  }
  
  const towerExists = gameData.towers.some(tower => tower.position.x === x && tower.position.y === y);
  if (towerExists) {
    showFloatingText(x, y, '已有炮塔！', '#EF4444');
    return;
  }
  
  if (!isPathValid(x, y)) {
    showFloatingText(x, y, '阻挡路径！', '#EF4444');
    return;
  }
  
  const towerData = gameData.towerTypes.find(t => t.id === gameData.selectedTower);
  if (!towerData) return;
  
  if (gameData.money < towerData.price) {
    showFloatingText(x, y, '金钱不足！', '#EF4444');
    return;
  }
  
  const tower = {
    id: `tower-${Date.now()}`,
    type: towerData.id,
    name: towerData.name,
    range: towerData.range,
    damage: towerData.damage,
    fireRate: towerData.fireRate,
    price: towerData.price,
    special: towerData.special,
    position: { x, y },
    level: 1,
    fireTimer: 0,
    isFrozen: false
  };
  
  if (tower.type === 'howitzer') {
    tower.cooldown = 0;
  }
  
  gameData.money -= towerData.price;
  updateGameInfo();
  
  gameData.towers.push(tower);
  gameData.blockedCells.add(`${x},${y}`);
}

function isPathValid(x, y) {
  if (gameData.blockedCells.has(`${x},${y}`)) {
    return false;
  }
  
  return !gameData.path.some(point => point.x === x && point.y === y);
}

function showTowerInfo(tower) {
  towerInfoName.textContent = tower.name;
  towerInfoLevel.textContent = tower.level;
  towerInfoRange.textContent = tower.range;
  towerInfoDamage.textContent = tower.damage;
  towerInfoFireRate.textContent = tower.fireRate;
  towerInfoSpecial.textContent = tower.special;
  
  const upgradeCostValue = Math.floor(tower.price * tower.level / 4);
  upgradeCost.textContent = upgradeCostValue;
  
  const sellAmountValue = Math.floor(tower.price * 0.5);
  sellAmount.textContent = sellAmountValue;
  
  gameData.selectedTower = tower;
  
  towerInfoScreen.classList.remove('hidden');
  
  const towerInfoButtons = document.querySelector('.tower-info-buttons');
  let fireButton = document.getElementById('fire-howitzer');
  
  if (tower.type === 'howitzer') {
    if (!fireButton) {
      fireButton = document.createElement('div');
      fireButton.id = 'fire-howitzer';
      fireButton.className = 'tower-info-button fire-button';
      towerInfoButtons.appendChild(fireButton);
    }
    
    if (tower.cooldown <= 0) {
      fireButton.textContent = '发射';
      fireButton.style.cursor = 'pointer';
      fireButton.onclick = () => {
        startHowitzerTargeting(tower);
        event.stopPropagation();
      };
    } else {
      fireButton.textContent = `冷却中: ${Math.ceil(tower.cooldown)}秒`;
      fireButton.style.cursor = 'not-allowed';
      fireButton.onclick = null;
    }
  } else if (fireButton) {
    fireButton.remove();
  }
}

function closeTowerInfo() {
  towerInfoScreen.classList.add('hidden');
  gameData.selectedTower = null;
  
  const fireButton = document.getElementById('fire-howitzer');
  if (fireButton) {
    fireButton.remove();
  }
  
  gameData.isHowitzerTargeting = false;
  gameData.selectedHowitzer = null;
  gameData.selectedTargetCell = null;
}

function startHowitzerTargeting(tower) {
  if (tower.cooldown > 0) return;
  
  closeTowerInfo();
  
  gameData.isHowitzerTargeting = true;
  gameData.selectedHowitzer = tower;
  gameData.selectedTargetCell = null;
  
  showFloatingText(tower.position.x, tower.position.y - 2, '请选择目标格子', '#F59E0B', 3);
}

function upgradeTower() {
  if (!gameData.selectedTower) return;
  
  const tower = gameData.selectedTower;
  const upgradeCostValue = Math.floor(tower.price * tower.level / 4);
  
  if (gameData.money < upgradeCostValue) {
    alert('金钱不足！');
    return;
  }
  
  gameData.money -= upgradeCostValue;
  updateGameInfo();
  
  tower.level++;
  
  if (tower.type === 'laser') {
    tower.damage = Math.floor(tower.damage + 0.5 * tower.level);
    tower.fireRate = Math.max(0.01, tower.fireRate * 0.85);
  } else {
    tower.damage = Math.floor(tower.damage * 1.5);
    tower.range = Math.floor(tower.range * 1.1);
    tower.fireRate = Math.max(0.1, tower.fireRate * 0.9);
  }
  
  showTowerInfo(tower);
}

function sellTower() {
  if (!gameData.selectedTower) return;
  
  const tower = gameData.selectedTower;
  const sellAmountValue = Math.floor(tower.price * 0.5);
  
  gameData.money += sellAmountValue;
  updateGameInfo();
  
  gameData.blockedCells.delete(`${tower.position.x},${tower.position.y}`);
  
  const index = gameData.towers.indexOf(tower);
  if (index !== -1) {
    gameData.towers.splice(index, 1);
  }
  
  towerInfoScreen.classList.add('hidden');
  gameData.selectedTower = null;
}

function updateGameInfo() {
  difficultyDisplay.textContent = `难度: ${getDifficultyName(gameData.difficulty)}`;
  waveDisplay.textContent = `波数: ${gameData.currentWave}/${gameData.waveSettings.maxBaseWave}`;
  moneyDisplay.textContent = `金钱: ${gameData.money}`;
  coreHealthDisplay.textContent = `核心血量: ${gameData.coreHealth}`;
}

function getDifficultyName(difficulty) {
  switch (difficulty) {
    case 'easy': return '简单';
    case 'normal': return '普通';
    case 'hard': return '困难';
    case 'hell': return '地狱';
    default: return '未知';
  }
}

function updateBossHealthBar() {
  if (!gameData.currentBoss) return;
  
  const healthPercentage = (gameData.currentBoss.health / gameData.currentBoss.maxHealth) * 100;
  bossHealthFill.style.width = `${healthPercentage}%`;
  bossHealthText.textContent = `BOSS: ${Math.floor(gameData.currentBoss.health)}/${gameData.currentBoss.maxHealth}`;
}