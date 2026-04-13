const gameCanvas = document.getElementById('game-canvas');
const ctx = gameCanvas.getContext('2d');

function resizeCanvas() {
  const container = gameCanvas.parentElement;
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  
  const gameWidth = gameData.gridSize.width * gameData.cellSize + 200;
  const gameHeight = gameData.gridSize.height * gameData.cellSize + 100;
  
  gameCanvas.width = Math.max(gameWidth, containerWidth);
  gameCanvas.height = Math.max(gameHeight, containerHeight);
  
  gameData.gridOffset = {
    x: (gameCanvas.width - gameData.gridSize.width * gameData.cellSize) / 2,
    y: (gameCanvas.height - gameData.gridSize.height * gameData.cellSize) / 2
  };
}

function renderGame() {
  ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
  
  renderGrid();
  renderPath();
  renderTowerPreview();
  renderTowers();
  renderMonsters();
  renderProjectiles();
  renderExplosions();
  renderEffects();
  renderFloatingTexts();
  renderRangeIndicator();
}

function renderGrid() {
  ctx.fillStyle = '#1F2937';
  ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
  
  for (let x = 0; x < gameData.gridSize.width; x++) {
    for (let y = 0; y < gameData.gridSize.height; y++) {
      const px = gameData.gridOffset.x + x * gameData.cellSize;
      const py = gameData.gridOffset.y + y * gameData.cellSize;
      
      if (gameData.blockedCells.has(`${x},${y}`)) {
        ctx.fillStyle = '#374151';
      } else {
        ctx.fillStyle = '#111827';
      }
      
      ctx.fillRect(px, py, gameData.cellSize, gameData.cellSize);
      
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, gameData.cellSize, gameData.cellSize);
    }
  }
}

function renderPath() {
  ctx.fillStyle = '#6B7280';
  
  gameData.path.forEach(point => {
    const px = gameData.gridOffset.x + point.x * gameData.cellSize;
    const py = gameData.gridOffset.y + point.y * gameData.cellSize;
    
    ctx.fillRect(px, py, gameData.cellSize, gameData.cellSize);
  });
  
  if (gameData.path.length > 0) {
    const startPoint = gameData.path[0];
    const endPoint = gameData.path[gameData.path.length - 1];
    
    const startX = gameData.gridOffset.x + startPoint.x * gameData.cellSize + gameData.cellSize / 2;
    const startY = gameData.gridOffset.y + startPoint.y * gameData.cellSize + gameData.cellSize / 2;
    
    const endX = gameData.gridOffset.x + endPoint.x * gameData.cellSize + gameData.cellSize / 2;
    const endY = gameData.gridOffset.y + endPoint.y * gameData.cellSize + gameData.cellSize / 2;
    
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(startX, startY, gameData.cellSize / 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(endX, endY, gameData.cellSize / 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderTowers() {
  gameData.towers.forEach(tower => {
    const px = gameData.gridOffset.x + tower.position.x * gameData.cellSize;
    const py = gameData.gridOffset.y + tower.position.y * gameData.cellSize;
    const centerX = px + gameData.cellSize / 2;
    const centerY = py + gameData.cellSize / 2;
    const radius = gameData.cellSize / 2 - 2;
    
    let color = '#3B82F6';
    let textColor = '#ffffff';
    switch (tower.type) {
      case 'energy': color = '#3B82F6'; textColor = '#ffffff'; break;
      case 'rapid': color = '#10B981'; textColor = '#ffffff'; break;
      case 'ice': color = '#06B6D4'; textColor = '#ffffff'; break;
      case 'pierce': color = '#8B5CF6'; textColor = '#ffffff'; break;
      case 'laser': color = '#F59E0B'; textColor = '#1F2937'; break;
      case 'rocket': color = '#EF4444'; textColor = '#ffffff'; break;
      case 'electro': color = '#EAB308'; textColor = '#1F2937'; break;
      case 'titan': color = '#DC2626'; textColor = '#ffffff'; break;
      case 'sniper': color = '#7C3AED'; textColor = '#ffffff'; break;
      case 'anti-air': color = '#14B8A6'; textColor = '#ffffff'; break;
      case 'flame': color = '#F97316'; textColor = '#ffffff'; break;
      case 'howitzer': color = '#6B7280'; textColor = '#ffffff'; break;
    }
    
    let currentColor = color;
    let currentAlpha = tower.isFrozen ? 0.6 : 1;
    if (tower.isFrozen) {
      currentColor = '#0EA5E9';
      textColor = '#ffffff';
    }
    
    ctx.save();
    
    ctx.shadowColor = currentColor;
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    ctx.fillStyle = currentColor;
    ctx.globalAlpha = currentAlpha;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
    
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    
    ctx.fillStyle = textColor;
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = currentAlpha;
    ctx.fillText(tower.level.toString(), centerX, centerY);
    
    ctx.restore();
    
    ctx.globalAlpha = 1;
    
    if (tower.isProtectedByFlame) {
      ctx.save();
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#F97316';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(centerX, centerY, gameData.cellSize / 2 + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });
}

function renderMonsters() {
  gameData.monsters.forEach(monster => {
    const px = gameData.gridOffset.x + monster.position.x * gameData.cellSize;
    const py = gameData.gridOffset.y + monster.position.y * gameData.cellSize;
    
    let color = '#9CA3AF';
    let textColor = '#ffffff';
    switch (monster.type) {
      case 'normal': color = '#F3F4F6'; textColor = '#1F2937'; break;
      case 'fast': color = '#34D399'; textColor = '#065F46'; break;
      case 'heavy': color = '#94A3B8'; textColor = '#1F2937'; break;
      case 'shield': color = '#60A5FA'; textColor = '#1E40AF'; break;
      case 'healer': color = '#F472B6'; textColor = '#9D174D'; break;
      case 'drone': color = '#A78BFA'; textColor = '#5B21B6'; break;
      case 'bomber': color = '#F87171'; textColor = '#991B1B'; break;
      case 'mech': color = '#9CA3AF'; textColor = '#1F2937'; break;
      case 'thief': color = '#E879F9'; textColor = '#7C3AED'; break;
      case 'charger': color = '#FBBD23'; textColor = '#92400E'; break;
      case 'assassin': color = '#4B5563'; textColor = '#E5E7EB'; break;
      case 'reaper': color = '#8B5CF6'; textColor = '#3B0764'; break;
      case 'ice-mage': color = '#22D3EE'; textColor = '#0C4A6E'; break;
      case 'boss': color = '#F87171'; textColor = '#ffffff'; break;
    }
    
    if (monster.isElite) {
      color = '#FBBF24';
      textColor = '#92400E';
    }
    
    let currentColor = color;
    if (monster.isStunned) {
      currentColor = '#FACC15';
      textColor = '#92400E';
    } else if (monster.isSlowed) {
      currentColor = '#38BDF8';
      textColor = '#0C4A6E';
    }
    
    const size = monster.type === 'boss' ? gameData.cellSize * 1.5 : gameData.cellSize * 0.8;
    const offset = (gameData.cellSize - size) / 2;
    
    ctx.save();
    
    ctx.shadowColor = currentColor;
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    ctx.fillStyle = currentColor;
    ctx.beginPath();
    ctx.arc(px + gameData.cellSize / 2, py + gameData.cellSize / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + gameData.cellSize / 2, py + gameData.cellSize / 2, size / 2, 0, Math.PI * 2);
    ctx.stroke();
    
    if (monster.type === 'shield') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px + gameData.cellSize / 2, py + gameData.cellSize / 2, size / 2 + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    ctx.font = monster.type === 'boss' ? 'bold 12px Arial' : 'bold 10px Arial';
    ctx.textAlign = 'center';
    
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = textColor;
    
    if (monster.type === 'boss') {
      ctx.fillText('BOSS', px + gameData.cellSize / 2, py + gameData.cellSize / 2 + 4);
    } else {
      const name = monster.name || getMonsterTypeName(monster.type);
      ctx.fillText(name, px + gameData.cellSize / 2, py + gameData.cellSize / 2 + 4);
    }
    ctx.restore();
    
    const healthPercentage = (monster.health / monster.maxHealth) * 100;
    const healthBarWidth = gameData.cellSize * 0.9;
    const healthBarHeight = 4;
    const healthBarX = px + (gameData.cellSize - healthBarWidth) / 2;
    const healthBarY = py - 8;
    
    ctx.fillStyle = 'rgba(31, 41, 55, 0.8)';
    ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
    
    ctx.fillStyle = healthPercentage > 50 ? '#34D399' : healthPercentage > 25 ? '#FBBF24' : '#F87171';
    ctx.fillRect(healthBarX, healthBarY, healthBarWidth * (healthPercentage / 100), healthBarHeight);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
  });
}

function getMonsterTypeName(type) {
  const typeNames = {
    'normal': '普通',
    'fast': '极速',
    'heavy': '重甲',
    'shield': '盾牌',
    'healer': '医疗',
    'drone': '无人机',
    'bomber': '爆破',
    'mech': '机械',
    'thief': '窃取',
    'charger': '冲锋',
    'assassin': '刺客',
    'reaper': '收割',
    'ice-mage': '冰法',
    'boss': 'BOSS'
  };
  return typeNames[type] || type;
}

function renderProjectiles() {
  gameData.projectiles.forEach(projectile => {
    const px = gameData.gridOffset.x + projectile.position.x * gameData.cellSize + gameData.cellSize / 2;
    const py = gameData.gridOffset.y + projectile.position.y * gameData.cellSize + gameData.cellSize / 2;
    
    let color = '#3B82F6';
    switch (projectile.towerType) {
      case 'energy': color = '#3B82F6'; break;
      case 'rapid': color = '#10B981'; break;
      case 'ice': color = '#06B6D4'; break;
      case 'pierce': color = '#8B5CF6'; break;
      case 'rocket': color = '#EF4444'; break;
      case 'electro': color = '#EAB308'; break;
      case 'sniper': color = '#7C3AED'; break;
      case 'anti-air': color = '#14B8A6'; break;
      case 'flame': color = '#F97316'; break;
      case 'howitzer': color = '#6B7280'; break;
    }
    
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function renderExplosions() {
  gameData.explosions.forEach(explosion => {
    const progress = explosion.time / 0.5;
    const alpha = 1 - progress;
    const radius = explosion.radius * progress;
    
    ctx.fillStyle = `rgba(245, 158, 11, ${alpha})`;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 0.5})`;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function renderEffects() {
  gameData.effects.forEach(effect => {
    if (effect.type === 'freeze') {
      const progress = effect.time / 1;
      const alpha = 1 - progress;
      const size = effect.size * (1 + progress * 0.5);
      
      ctx.fillStyle = `rgba(59, 130, 246, ${alpha * 0.3})`;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect.type === 'stun') {
      const progress = effect.time / 1;
      const alpha = 1 - progress;
      const size = effect.size * (1 + progress * 0.5);
      
      ctx.fillStyle = `rgba(245, 158, 11, ${alpha * 0.3})`;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const progress = effect.time / 0.3;
      ctx.strokeStyle = `rgba(59, 130, 246, ${1 - progress})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(effect.x, effect.y);
      ctx.lineTo(effect.x + Math.cos(effect.angle) * effect.length, effect.y + Math.sin(effect.angle) * effect.length);
      ctx.stroke();
    }
  });
}

function renderFloatingTexts() {
  gameData.floatingTexts.forEach(text => {
    const alpha = 1 - text.time / 1;
    const offsetY = text.time * 30;
    
    ctx.fillStyle = `${text.color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`;
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text.text, text.x, text.y - offsetY);
  });
}

function renderRangeIndicator() {
  if (!gameData.selectedTower || typeof gameData.selectedTower !== 'object') return;
  if (!gameData.selectedTower.position) return;
  
  const tower = gameData.selectedTower;
  const centerX = gameData.gridOffset.x + tower.position.x * gameData.cellSize + gameData.cellSize / 2;
  const centerY = gameData.gridOffset.y + tower.position.y * gameData.cellSize + gameData.cellSize / 2;
  const radius = tower.range * gameData.cellSize;
  
  ctx.save();
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function renderTowerPreview() {
  if (!gameData.selectedTower || typeof gameData.selectedTower !== 'string') return;
  if (!gameData.selectedCell || typeof gameData.selectedCell !== 'object') return;
  
  const towerType = gameData.towerTypes.find(t => t.id === gameData.selectedTower);
  if (!towerType) return;
  
  const x = gameData.selectedCell.x;
  const y = gameData.selectedCell.y;
  
  if (x < 0 || x >= gameData.gridSize.width || y < 0 || y >= gameData.gridSize.height) {
    return;
  }
  
  const px = gameData.gridOffset.x + x * gameData.cellSize;
  const py = gameData.gridOffset.y + y * gameData.cellSize;
  
  const isBlocked = gameData.blockedCells.has(`${x},${y}`);
  const hasTower = gameData.towers.some(t => t.position.x === x && t.position.y === y);
  const isPath = gameData.path.some(p => p.x === x && p.y === y);
  const canPlace = !isBlocked && !hasTower && !isPath;
  
  let previewColor, strokeColor, rangeColor;
  if (canPlace) {
    previewColor = 'rgba(34, 197, 94, 0.4)';
    strokeColor = '#22C55E';
    rangeColor = 'rgba(34, 197, 94, 0.3)';
  } else if (isPath) {
    previewColor = 'rgba(107, 114, 128, 0.3)';
    strokeColor = '#6B7280';
    rangeColor = 'rgba(107, 114, 128, 0.3)';
  } else {
    previewColor = 'rgba(239, 68, 68, 0.4)';
    strokeColor = '#EF4444';
    rangeColor = 'rgba(239, 68, 68, 0.3)';
  }
  
  ctx.save();
  
  ctx.fillStyle = previewColor;
  ctx.fillRect(px + 1, py + 1, gameData.cellSize - 2, gameData.cellSize - 2);
  
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, gameData.cellSize - 2, gameData.cellSize - 2);
  
  const rangeRadius = towerType.range * gameData.cellSize;
  const centerX = px + gameData.cellSize / 2;
  const centerY = py + gameData.cellSize / 2;
  
  ctx.strokeStyle = rangeColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, rangeRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  
  ctx.fillStyle = strokeColor;
  ctx.font = 'bold 11px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;
  ctx.fillText(towerType.name, centerX, py + gameData.cellSize + 5);
  
  ctx.restore();
}

function createExplosion(gridX, gridY, radius) {
  const x = gameData.gridOffset.x + gridX * gameData.cellSize + gameData.cellSize / 2;
  const y = gameData.gridOffset.y + gridY * gameData.cellSize + gameData.cellSize / 2;
  
  const explosion = {
    x,
    y,
    radius: radius * gameData.cellSize,
    time: 0
  };
  
  gameData.explosions.push(explosion);
}

function createLaser(startX, startY, endX, endY) {
  const startGridX = Math.floor((startX - gameData.gridOffset.x) / gameData.cellSize);
  const startGridY = Math.floor((startY - gameData.gridOffset.y) / gameData.cellSize);
  const endGridX = Math.floor((endX - gameData.gridOffset.x) / gameData.cellSize);
  const endGridY = Math.floor((endY - gameData.gridOffset.y) / gameData.cellSize);
  
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  
  const laser = {
    x: startX,
    y: startY,
    length,
    angle,
    time: 0,
    startGridX,
    startGridY,
    endGridX,
    endGridY
  };
  
  gameData.effects.push(laser);
}

function createFreezeEffect(gridX, gridY) {
  const x = gameData.gridOffset.x + gridX * gameData.cellSize + gameData.cellSize / 2;
  const y = gameData.gridOffset.y + gridY * gameData.cellSize + gameData.cellSize / 2;
  
  const effect = {
    type: 'freeze',
    x,
    y,
    size: gameData.cellSize,
    time: 0
  };
  
  gameData.effects.push(effect);
}

function createStunEffect(gridX, gridY) {
  const x = gameData.gridOffset.x + gridX * gameData.cellSize + gameData.cellSize / 2;
  const y = gameData.gridOffset.y + gridY * gameData.cellSize + gameData.cellSize / 2;
  
  const effect = {
    type: 'stun',
    x,
    y,
    size: gameData.cellSize,
    time: 0
  };
  
  gameData.effects.push(effect);
}

function updateExplosions() {
  for (let i = gameData.explosions.length - 1; i >= 0; i--) {
    gameData.explosions[i].time += gameData.deltaTime;
    if (gameData.explosions[i].time >= 0.5) {
      gameData.explosions.splice(i, 1);
    }
  }
}

function updateEffects() {
  for (let i = gameData.effects.length - 1; i >= 0; i--) {
    gameData.effects[i].time += gameData.deltaTime;
    if (gameData.effects[i].time >= 0.3) {
      gameData.effects.splice(i, 1);
    }
  }
}

function updateFloatingTexts() {
  for (let i = gameData.floatingTexts.length - 1; i >= 0; i--) {
    gameData.floatingTexts[i].time += gameData.deltaTime;
    if (gameData.floatingTexts[i].time >= 1) {
      gameData.floatingTexts.splice(i, 1);
    }
  }
}

function showFloatingText(gridX, gridY, text, color) {
  const x = gameData.gridOffset.x + gridX * gameData.cellSize + gameData.cellSize / 2;
  const y = gameData.gridOffset.y + gridY * gameData.cellSize + gameData.cellSize / 2;
  
  const floatingText = {
    x,
    y,
    text,
    color,
    time: 0
  };
  
  gameData.floatingTexts.push(floatingText);
}