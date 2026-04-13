function findTarget(tower) {
  let targetMonster = null;
  let highestPriority = -1;
  let closestDistance = Infinity;
  
  const endPoint = gameData.path[gameData.path.length - 1];
  
  for (const monster of gameData.monsters) {
    const dx = monster.position.x - tower.position.x;
    const dy = monster.position.y - tower.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > tower.range) {
      continue;
    }
    
    if (tower.type === 'anti-air' && monster.type !== 'drone') {
      continue;
    }
    
    if (monster.type === 'assassin' && monster.isInvulnerable) {
      continue;
    }
    
    let priority;
    if (monster.isFlying) {
      const endDx = endPoint.x - monster.position.x;
      const endDy = endPoint.y - monster.position.y;
      const distanceToEnd = Math.sqrt(endDx * endDx + endDy * endDy);
      priority = gameData.path.length - distanceToEnd;
    } else {
      priority = monster.pathIndex + (monster.progress / 10);
    }
    
    if (priority > highestPriority) {
      highestPriority = priority;
      closestDistance = distance;
      targetMonster = monster;
    } else if (priority === highestPriority && distance < closestDistance) {
      closestDistance = distance;
      targetMonster = monster;
    }
  }
  
  return targetMonster;
}

function shootTarget(tower, target) {
  switch (tower.type) {
    case 'energy':
    case 'rapid':
    case 'ice':
    case 'titan':
    case 'sniper':
    case 'anti-air':
    case 'flame':
      createProjectile(tower, target);
      break;
    case 'pierce':
      createPierceProjectile(tower, target);
      break;
    case 'laser':
      createLaserEffect(tower);
      break;
    case 'rocket':
      createRocketProjectile(tower, target);
      break;
    case 'electro':
      createElectroProjectile(tower, target);
      break;
  }
}

function createProjectile(tower, target) {
  const projectile = {
    type: 'normal',
    towerType: tower.type,
    damage: tower.damage,
    position: { ...tower.position },
    target: { ...target.position },
    speed: 18,
    tower: tower,
    targetMonster: target
  };
  
  gameData.projectiles.push(projectile);
}

function createPierceProjectile(tower, target) {
  const projectile = {
    type: 'pierce',
    towerType: tower.type,
    damage: tower.damage,
    position: { ...tower.position },
    direction: { x: 0, y: -1 },
    speed: 8,
    distance: 0,
    maxDistance: tower.range,
    tower: tower
  };
  
  if (target) {
    const dx = target.position.x - tower.position.x;
    const dy = target.position.y - tower.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    projectile.direction = { x: dx / distance, y: dy / distance };
  }
  
  gameData.projectiles.push(projectile);
}

function createLaserEffect(tower) {
  const target = findTarget(tower);
  if (!target) return;
  
  const startX = gameData.gridOffset.x + tower.position.x * gameData.cellSize + gameData.cellSize / 2;
  const startY = gameData.gridOffset.y + tower.position.y * gameData.cellSize + gameData.cellSize / 2;
  const endX = gameData.gridOffset.x + target.position.x * gameData.cellSize + gameData.cellSize / 2;
  const endY = gameData.gridOffset.y + target.position.y * gameData.cellSize + gameData.cellSize / 2;
  
  createLaser(startX, startY, endX, endY);
  damageMonster(target, tower.damage);
  
  const dx = target.position.x - tower.position.x;
  const dy = target.position.y - tower.position.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const direction = { x: dx / distance, y: dy / distance };
  
  gameData.monsters.forEach(monster => {
    if (monster === target) return;
    
    const mx = monster.position.x - tower.position.x;
    const my = monster.position.y - tower.position.y;
    const dot = mx * direction.x + my * direction.y;
    
    if (dot < 0) return;
    if (dot > tower.range) return;
    
    const cross = mx * direction.y - my * direction.x;
    const distanceToLine = Math.abs(cross);
    
    if (distanceToLine < 0.5) {
      damageMonster(monster, tower.damage * gameData.deltaTime * 5);
    }
  });
}

function createRocketProjectile(tower, target) {
  const projectile = {
    type: 'rocket',
    towerType: tower.type,
    damage: tower.damage,
    position: { ...tower.position },
    target: { ...target.position },
    speed: 12,
    tower: tower
  };
  
  gameData.projectiles.push(projectile);
}

function createElectroProjectile(tower, target) {
  const projectile = {
    type: 'electro',
    towerType: tower.type,
    damage: tower.damage,
    position: { ...tower.position },
    target: { ...target.position },
    speed: 14,
    tower: tower
  };
  
  gameData.projectiles.push(projectile);
}

function createAAProjectile(tower, target) {
  const projectile = {
    type: 'aa',
    towerType: tower.type,
    damage: tower.damage,
    position: { ...tower.position },
    target: { ...target.position },
    speed: 15,
    tower: tower
  };
  
  gameData.projectiles.push(projectile);
}

function updateProjectiles() {
  for (let i = gameData.projectiles.length - 1; i >= 0; i--) {
    const projectile = gameData.projectiles[i];
    
    switch (projectile.type) {
      case 'normal':
      case 'rocket':
      case 'electro':
      case 'aa':
      case 'howitzer':
        const dx = projectile.target.x - projectile.position.x;
        const dy = projectile.target.y - projectile.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 0.1) {
          handleProjectileHit(projectile);
          gameData.projectiles.splice(i, 1);
        } else {
          const speed = projectile.speed * gameData.deltaTime;
          projectile.position.x += (dx / distance) * speed;
          projectile.position.y += (dy / distance) * speed;
          
          if (projectile.tower) {
            const target = findTarget(projectile.tower);
            if (target) {
              projectile.target = { ...target.position };
            }
          }
        }
        break;
        
      case 'pierce':
        projectile.position.x += projectile.direction.x * projectile.speed * gameData.deltaTime;
        projectile.position.y += projectile.direction.y * projectile.speed * gameData.deltaTime;
        projectile.distance += projectile.speed * gameData.deltaTime;
        
        if (projectile.distance >= projectile.maxDistance) {
          gameData.projectiles.splice(i, 1);
          continue;
        }
        
        let hitMonster = false;
        for (const monster of gameData.monsters) {
          const dx = monster.position.x - projectile.position.x;
          const dy = monster.position.y - projectile.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 0.5) {
            damageMonster(monster, projectile.damage);
            hitMonster = true;
          }
        }
        
        if ((projectile.towerType !== 'rapid' && projectile.towerType !== 'pierce') && hitMonster) {
          gameData.projectiles.splice(i, 1);
        }
        break;
    }
  }
}

function handleProjectileHit(projectile) {
  if (projectile.isBossRocket) {
    for (let j = gameData.towers.length - 1; j >= 0; j--) {
      const tower = gameData.towers[j];
      const dx = tower.position.x - projectile.position.x;
      const dy = tower.position.y - projectile.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= 0.5) {
        gameData.blockedCells.delete(`${tower.position.x},${tower.position.y}`);
        gameData.towers.splice(j, 1);
      }
    }
    
    createExplosion(projectile.position.x, projectile.position.y, 1.5);
    
    gameData.monsters.forEach(monster => {
      const dx = monster.position.x - projectile.position.x;
      const dy = monster.position.y - projectile.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= 1.5) {
        damageMonster(monster, projectile.damage);
      }
    });
    
    return;
  }
  
  switch (projectile.type) {
    case 'normal':
      const targetMonster = findClosestMonster(projectile.position.x, projectile.position.y, 0.5);
      if (targetMonster) {
        damageMonster(targetMonster, projectile.damage);
        
        if (projectile.towerType === 'ice') {
          if (!targetMonster.isSlowed && targetMonster.type !== 'mech') {
            targetMonster.isSlowed = true;
            targetMonster.originalSpeed = targetMonster.speed;
            targetMonster.speed *= 0.5;
            targetMonster.slowDuration = 5;
            createFreezeEffect(targetMonster.position.x, targetMonster.position.y);
          }
        } else if (projectile.towerType === 'sniper') {
          if (Math.random() < 0.25) {
            damageMonster(targetMonster, projectile.damage);
            showFloatingText(targetMonster.position.x, targetMonster.position.y, '暴击!', '#F59E0B');
          }
        }
      }
      break;
      
    case 'rocket':
      createExplosion(projectile.position.x, projectile.position.y, 0.3);
      
      gameData.monsters.forEach(monster => {
        const dx = monster.position.x - projectile.position.x;
        const dy = monster.position.y - projectile.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= 0.3) {
          damageMonster(monster, projectile.damage);
        }
      });
      break;
      
    case 'electro':
      createExplosion(projectile.position.x, projectile.position.y, 0.2);
      
      gameData.monsters.forEach(monster => {
        const dx = monster.position.x - projectile.position.x;
        const dy = monster.position.y - projectile.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= 0.2) {
          damageMonster(monster, projectile.damage);
          
          if (!monster.isStunned && monster.type !== 'mech') {
            monster.isStunned = true;
            monster.stunDuration = 1;
            createStunEffect(monster.position.x, monster.position.y);
          }
        }
      });
      break;
      
    case 'howitzer':
      createExplosion(projectile.position.x, projectile.position.y, 3);
      
      gameData.monsters.forEach(monster => {
        const dx = Math.abs(monster.position.x - projectile.position.x);
        const dy = Math.abs(monster.position.y - projectile.position.y);
        
        if (dx <= 3 && dy <= 3) {
          damageMonster(monster, projectile.damage);
          showFloatingText(monster.position.x, monster.position.y, `-${projectile.damage}`, '#EF4444');
        }
      });
      
      showFloatingText(projectile.position.x, projectile.position.y, '超大范围伤害!', '#F59E0B', 2);
      break;
  }
}

function findClosestMonster(x, y, radius) {
  let closestMonster = null;
  let closestDistance = Infinity;
  
  gameData.monsters.forEach(monster => {
    const dx = monster.position.x - x;
    const dy = monster.position.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < closestDistance && distance <= radius) {
      closestDistance = distance;
      closestMonster = monster;
    }
  });
  
  return closestMonster;
}

function damageMonster(monster, damage) {
  if (monster.isInvulnerable) return;
  
  let isProtected = false;
  if (monster.type !== 'shield' && gameData.shieldMonsters && gameData.shieldMonsters.length > 0) {
    for (let i = 0; i < gameData.shieldMonsters.length; i++) {
      const shieldMonster = gameData.shieldMonsters[i];
      if (!shieldMonster || shieldMonster.health <= 0) continue;
      
      const dx = monster.position.x - shieldMonster.position.x;
      const dy = monster.position.y - shieldMonster.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= 1) {
        isProtected = true;
        break;
      }
    }
  }
  
  if (isProtected) {
    monster.health -= damage * 0.1;
  } else {
    monster.health -= damage;
  }
  
  monster.health = Math.max(0, monster.health);
  
  soundManager.playSound('enemyHitSound');
  
  if (monster.type === 'charger') {
    if (!monster.isCharging) {
      monster.isCharging = true;
      monster.originalSpeed = monster.speed;
      monster.speed = 6;
    }
  } else if (monster.type === 'assassin') {
    if (!monster.isInvulnerable && (!monster.invulnerableCooldown || monster.invulnerableCooldown <= 0)) {
      monster.isInvulnerable = true;
      monster.invulnerableDuration = 5;
      monster.originalSpeed = monster.speed;
      monster.speed = 8;
      monster.invulnerableCooldown = 10;
    }
  }
}

function damageCore(damage) {
  gameData.coreHealth -= damage;
  updateGameInfo();
  
  if (gameData.coreHealth <= 0) {
    gameData.isGameOver = true;
    changeGameState('game-over');
  }
}

function updateTowers() {
  handleFlameTowerProtection();
  
  gameData.towers.forEach(tower => {
    if (tower.type === 'flame' && tower.isFrozen && tower.frozenTimer > 0) {
      tower.frozenTimer -= gameData.deltaTime;
      if (tower.frozenTimer <= 0) {
        tower.isFrozen = false;
        tower.frozenTimer = 0;
      }
    }
    
    if (tower.isFrozen) return;
    
    if (tower.type === 'howitzer' && tower.cooldown !== undefined) {
      tower.cooldown -= gameData.deltaTime;
      if (tower.cooldown < 0) {
        tower.cooldown = 0;
      }
    }
    
    tower.fireTimer += gameData.deltaTime;
    
    if (tower.fireTimer >= tower.fireRate) {
      const target = findTarget(tower);
      
      if (target) {
        shootTarget(tower, target);
        tower.fireTimer = 0;
      }
    }
  });
}

function handleFlameTowerProtection() {
  const activeFlameTowers = gameData.towers.filter(tower => 
    tower.type === 'flame' && !tower.isFrozen
  );
  
  gameData.towers.forEach(tower => {
    if (tower.type === 'flame') return;
    
    let isProtected = false;
    for (const flameTower of activeFlameTowers) {
      const dx = Math.abs(tower.position.x - flameTower.position.x);
      const dy = Math.abs(tower.position.y - flameTower.position.y);
      
      if (dx <= 1 && dy <= 1) {
        isProtected = true;
        break;
      }
    }
    
    tower.isProtectedByFlame = isProtected;
  });
}

function updateMonsters() {
  gameData.shieldMonsters = [];
  for (let i = 0; i < gameData.monsters.length; i++) {
    if (gameData.monsters[i].type === 'shield' && gameData.monsters[i].health > 0) {
      gameData.shieldMonsters.push(gameData.monsters[i]);
    }
  }
  
  for (let i = gameData.monsters.length - 1; i >= 0; i--) {
    const monster = gameData.monsters[i];
    
    if (monster.health <= 0) {
      if (monster.type === 'bomber' && !monster.isBomberActivated) {
      }
      
      gameData.monsters.splice(i, 1);
      
      const money = gameData.difficultySettings[gameData.difficulty].moneyPerKill;
      gameData.money += money;
      updateGameInfo();
      
      showFloatingText(monster.position.x, monster.position.y, `+${money}`, '#10B981');
      soundManager.playSound('enemyDieSound');
      
      if (monster.type === gameData.waveSettings.bossMonster) {
        bossHealthBar.classList.add('hidden');
        bossHealthText.classList.add('hidden');
        gameData.currentBoss = null;
      }
      
      continue;
    }
    
    if (monster.isStunned) {
      monster.stunDuration -= gameData.deltaTime;
      if (monster.stunDuration <= 0) {
        monster.isStunned = false;
      } else {
        continue;
      }
    }
    
    if (monster.isSlowed) {
      monster.slowDuration -= gameData.deltaTime;
      if (monster.slowDuration <= 0) {
        monster.isSlowed = false;
        monster.speed = monster.originalSpeed;
      }
    }
    
    if (monster.isInvulnerable) {
      monster.invulnerableDuration -= gameData.deltaTime;
      if (monster.invulnerableDuration <= 0) {
        monster.isInvulnerable = false;
        if (monster.originalSpeed !== undefined) {
          monster.speed = monster.originalSpeed;
          monster.originalSpeed = undefined;
        }
      }
    }
    
    if (monster.type === 'assassin' && monster.invulnerableCooldown > 0) {
      monster.invulnerableCooldown -= gameData.deltaTime;
    }
    
    if (monster.type === 'bomber') {
      monster.bomberTimer -= gameData.deltaTime;
      if (monster.bomberTimer <= 0 && !monster.isBomberActivated) {
        monster.isBomberActivated = true;
        
        createExplosion(monster.position.x, monster.position.y, 1.5);
        
        for (let j = gameData.towers.length - 1; j >= 0; j--) {
          const tower = gameData.towers[j];
          const dx = tower.position.x - monster.position.x;
          const dy = tower.position.y - monster.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance <= 1.5) {
            gameData.blockedCells.delete(`${tower.position.x},${tower.position.y}`);
            gameData.towers.splice(j, 1);
          }
        }
        
        gameData.monsters.splice(i, 1);
        continue;
      }
    } else if (monster.type === 'healer') {
      monster.healerTimer -= gameData.deltaTime;
      if (monster.healerTimer <= 0) {
        gameData.monsters.forEach(m => {
          if (m.health < m.maxHealth) {
            m.health = Math.min(m.maxHealth, m.health + 15);
          }
        });
        
        monster.healerTimer = 1;
      }
    } else if (monster.type === 'reaper') {
      monster.reaperTimer -= gameData.deltaTime;
      if (monster.reaperTimer <= 0) {
        const directions = [
          { x: 0, y: -1 },
          { x: 0, y: 1 },
          { x: -1, y: 0 },
          { x: 1, y: 0 }
        ];
        const direction = directions[Math.floor(Math.random() * directions.length)];
        
        const startX = gameData.gridOffset.x + monster.position.x * gameData.cellSize + gameData.cellSize / 2;
        const startY = gameData.gridOffset.y + monster.position.y * gameData.cellSize + gameData.cellSize / 2;
        const endX = startX + direction.x * 3 * gameData.cellSize;
        const endY = startY + direction.y * 3 * gameData.cellSize;
        
        createLaser(startX, startY, endX, endY);
        
        for (let j = 1; j <= 3; j++) {
          const x = monster.position.x + direction.x * j;
          const y = monster.position.y + direction.y * j;
          
          if (x >= 0 && x < gameData.gridSize.width && y >= 0 && y < gameData.gridSize.height) {
            for (let k = gameData.towers.length - 1; k >= 0; k--) {
              const tower = gameData.towers[k];
              if (tower.position.x === x && tower.position.y === y) {
                gameData.blockedCells.delete(`${tower.position.x},${tower.position.y}`);
                gameData.towers.splice(k, 1);
                break;
              }
            }
          }
        }
        
        monster.reaperTimer = 3;
      }
    } else if (monster.type === 'ice-mage') {
      monster.iceMageTimer -= gameData.deltaTime;
      if (monster.iceMageTimer <= 0 && gameData.towers.length > 0) {
        const tower = gameData.towers[Math.floor(Math.random() * gameData.towers.length)];
        
        if (!tower.isFrozen && !tower.isProtectedByFlame) {
          if (tower.type === 'flame') {
            tower.isFrozen = true;
            tower.frozenTimer = 10;
          } else {
            tower.isFrozen = true;
          }
          
          createFreezeEffect(tower.position.x, tower.position.y);
        }
        
        monster.iceMageTimer = 3;
      }
    } else if (monster.type === gameData.waveSettings.bossMonster) {
      monster.summonTimer -= gameData.deltaTime;
      if (monster.summonTimer <= 0 && gameData.monsters.length < 30) {
        const monsterType = gameData.waveSettings.allMonsters[Math.floor(Math.random() * gameData.waveSettings.allMonsters.length)];
        const monsterData = gameData.monsterTypes.find(m => m.id === monsterType);
        
        const difficulty = gameData.difficultySettings[gameData.difficulty];
        const health = monsterData.health * difficulty.monsterHealthMultiplier * (1 + gameData.currentWave * 0.05);
        const speed = monsterData.speed * difficulty.monsterSpeedMultiplier;
        const coreDamage = monsterData.coreDamage * difficulty.monsterCoreDamageMultiplier;
        
        const newMonster = {
          id: `monster-${Date.now()}-${gameData.monsters.length}`,
          type: monsterType,
          name: monsterData.name,
          health: health,
          maxHealth: health,
          speed: speed,
          coreDamage: coreDamage,
          position: { x: monster.position.x, y: monster.position.y },
          pathIndex: monster.pathIndex,
          progress: monster.progress,
          isFlying: monsterType === 'drone',
          isStunned: false,
          isSlowed: false,
          slowDuration: 0,
          isInvulnerable: false,
          invulnerableDuration: 0,
          isBomberActivated: false,
          bomberTimer: 5,
          healerTimer: 0,
          reaperTimer: 0,
          iceMageTimer: 0
        };
        
        gameData.monsters.push(newMonster);
        monster.summonTimer = 8;
      }
      
      monster.rocketTimer -= gameData.deltaTime;
      if (monster.rocketTimer <= 0 && gameData.towers.length > 0) {
        const rocketCount = gameData.towers.length > 5 ? 2 : 1;
        const targetTowers = [];
        const availableTowers = [...gameData.towers];
        
        for (let j = 0; j < rocketCount && availableTowers.length > 0; j++) {
          const index = Math.floor(Math.random() * availableTowers.length);
          targetTowers.push(availableTowers[index]);
          availableTowers.splice(index, 1);
        }
        
        targetTowers.forEach(tower => {
          const projectile = {
            type: 'rocket',
            towerType: 'rocket',
            damage: 1000,
            position: { ...monster.position },
            target: { ...tower.position },
            speed: 3,
            isBossRocket: true
          };
          
          gameData.projectiles.push(projectile);
        });
        
        monster.rocketTimer = 8;
      }
      
      if (!gameData.lastBossHealthUpdate) gameData.lastBossHealthUpdate = 0;
      gameData.lastBossHealthUpdate += gameData.deltaTime;
      if (gameData.lastBossHealthUpdate >= 0.2) {
        updateBossHealthBar();
        gameData.lastBossHealthUpdate = 0;
      }
    }
    
    if (!monster.isStunned) {
      if (monster.isFlying) {
        const endPoint = gameData.path[gameData.path.length - 1];
        const dx = endPoint.x - monster.position.x;
        const dy = endPoint.y - monster.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 0.3) {
          damageCore(monster.coreDamage);
          gameData.monsters.splice(i, 1);
        } else {
          const speed = monster.speed * gameData.deltaTime * 0.15;
          monster.position.x += (dx / distance) * speed;
          monster.position.y += (dy / distance) * speed;
        }
      } else {
        if (monster.pathIndex < gameData.path.length - 1) {
          const currentPoint = gameData.path[monster.pathIndex];
          const nextPoint = gameData.path[monster.pathIndex + 1];
          
          const dx = nextPoint.x - currentPoint.x;
          const dy = nextPoint.y - currentPoint.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          monster.progress += monster.speed * gameData.deltaTime * 0.15;
          
          if (monster.progress >= distance) {
            monster.pathIndex++;
            monster.progress = 0;
          } else {
            const progressRatio = monster.progress / distance;
            monster.position.x = currentPoint.x + dx * progressRatio;
            monster.position.y = currentPoint.y + dy * progressRatio;
          }
        } else {
          damageCore(monster.coreDamage);
          gameData.monsters.splice(i, 1);
        }
      }
    }
  }
}