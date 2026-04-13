const gameData = {
  gameState: 'menu',
  isAdminMode: false,
  selectedTower: null,
  selectedCell: null,
  currentWave: 1,
  difficulty: 'easy',
  money: 1000,
  coreHealth: 100,
  isGameOver: false,
  isVictory: false,
  isWaveActive: false,
  waveStartTime: 0,
  waveDelay: 5000,
  currentBoss: null,
  
  gridSize: { width: 18, height: 12 },
  cellSize: 35,
  gridOffset: { x: 100, y: 60 },
  
  towers: [],
  monsters: [],
  projectiles: [],
  explosions: [],
  effects: [],
  floatingTexts: [],
  
  path: [],
  blockedCells: new Set(),
  
  towerTypes: [
    { id: 'energy', name: '能量炮', range: 6, damage: 10, fireRate: 1.0, price: 100, special: '最基础的炮台，也是最便宜的' },
    { id: 'rapid', name: '速射炮', range: 6, damage: 10, fireRate: 0.1, price: 300, special: '极速射击，快速歼灭' },
    { id: 'ice', name: '冰锥炮', range: 6, damage: 10, fireRate: 1.2, price: 200, special: '减速减速，射中后怪物速度减慢50%，持续五秒' },
    { id: 'pierce', name: '穿刺炮', range: 6, damage: 5, fireRate: 0.8, price: 400, special: '完美穿刺，用穿透性尖刺击中怪物' },
    { id: 'laser', name: '激光炮', range: 6, damage: 1, fireRate: 0.01, price: 500, special: '发射激光，用穿透性激光击中怪物' },
    { id: 'rocket', name: '火箭炮', range: 6, damage: 120, fireRate: 1.3, price: 600, special: '范围爆破，激动怪物后炸开形成0.3格半径的冲击波并受到伤害' },
    { id: 'electro', name: '电磁炮', range: 6, damage: 90, fireRate: 1.5, price: 700, special: '眩晕眩晕，发射电磁击中怪物后炸开形成半径为0.2格的冲击波被冲击波波及和被射中的怪物获得一秒的眩晕效果并受到伤害' },
    { id: 'titan', name: '泰坦炮', range: 8, damage: 320, fireRate: 1.8, price: 1000, special: '超高伤害，毁灭每一个击中的怪物' },
    { id: 'sniper', name: '狙击炮', range: 24, damage: 500, fireRate: 2.4, price: 1200, special: '弹无虚发，精准打击每个怪物，有25%的概率造成双倍伤害' },
    { id: 'anti-air', name: '防空炮', range: 10, damage: 100, fireRate: 0.5, price: 250, special: '专业防空，对无人机精准打击（只攻击无人机）' },
    { id: 'flame', name: '烈火炮', range: 6, damage: 30, fireRate: 0.8, price: 350, special: '溶解溶解，自身被冰霜法师冻结十秒后解冻，并且在自己没被冻住时，可保护3×3范围内的炮塔不被冻住' },
    { id: 'howitzer', name: '加农炮', range: 15, damage: 1500, fireRate: 30.0, price: 2000, special: '手动操控，对3x3范围内的敌人造成1500点伤害' }
  ],
  
  monsterTypes: [
    { id: 'normal', name: '普通士兵', health: 100, speed: 3, coreDamage: 2, special: '最基础的怪物' },
    { id: 'fast', name: '极速士兵', health: 80, speed: 6, coreDamage: 2, special: '快如闪电，直逼防线' },
    { id: 'heavy', name: '重甲士兵', health: 150, speed: 1, coreDamage: 2, special: '移动坦克，坚不可摧' },
    { id: 'shield', name: '盾牌士兵', health: 200, speed: 2, coreDamage: 5, special: '保护保护，保护自身半径一格以内的怪物，让他们拥有90%的免伤效果（自己没有）' },
    { id: 'healer', name: '医疗兵', health: 100, speed: 2.5, coreDamage: 5, special: '治疗治疗，治疗全场的怪物，治疗效率15/秒' },
    { id: 'drone', name: '无人机', health: 300, speed: 8, coreDamage: 12, special: '极速飞跃，无视地形飞向核心' },
    { id: 'bomber', name: '爆破兵', health: 120, speed: 2, coreDamage: 12, special: '爆破爆破，登场后一段时间爆炸，炸毁3×3范围内的炮台，自身也会死亡，但是如果炮台直接将其击杀则不爆炸' },
    { id: 'mech', name: '机械士兵', health: 200, speed: 1.5, coreDamage: 15, special: '机械之心，免疫眩晕效果和减速效果' },
    { id: 'thief', name: '窃取者', health: 100, speed: 7, coreDamage: 15, special: '音速窃取，登场后击杀怪物只给10%的金钱，并且每秒钟窃取玩家10的金钱' },
    { id: 'charger', name: '冲锋兵', health: 200, speed: 3, coreDamage: 15, special: '极速冲锋，受到伤害后速度参数变为6' },
    { id: 'assassin', name: '刺客', health: 120, speed: 5, coreDamage: 20, special: '偷家偷家，受到伤害后无敌5s并且速度参数变为8' },
    { id: 'reaper', name: '收割者', health: 500, speed: 1.2, coreDamage: 20, special: '摧毁摧毁，登场后每隔三秒向上下左右随机一方向发射一条长三格的激光，激光直接摧毁炮塔' },
    { id: 'ice-mage', name: '寒冰法师', health: 200, speed: 1.5, coreDamage: 20, special: '冻结冻结，登场后每隔三秒永久冻结场上的随机炮台，使他不能攻击' },
    { id: 'boss', name: '最终boss', health: 100000, speed: 0.5, coreDamage: 100, special: '最终之战，登场后最底下出现血条，并在自身位置召唤以上的各种怪物，并每隔五秒锁定全场的三个炮台，发射火箭弹并摧毁' }
  ],
  
  difficultySettings: {
    easy: { initialMoney: 1000, monsterHealthMultiplier: 0.8, monsterSpeedMultiplier: 1.0, monsterCoreDamageMultiplier: 0.8, moneyPerKill: 20 },
    normal: { initialMoney: 800, monsterHealthMultiplier: 1.0, monsterSpeedMultiplier: 1.0, monsterCoreDamageMultiplier: 1.0, moneyPerKill: 20 },
    hard: { initialMoney: 600, monsterHealthMultiplier: 1.5, monsterSpeedMultiplier: 1.2, monsterCoreDamageMultiplier: 1.5, moneyPerKill: 15 },
    hell: { initialMoney: 400, monsterHealthMultiplier: 2.0, monsterSpeedMultiplier: 1.5, monsterCoreDamageMultiplier: 2.0, moneyPerKill: 10 }
  },
  
  waveSettings: {
    baseMonsters: ['normal', 'fast', 'heavy'],
    allMonsters: ['normal', 'fast', 'heavy', 'shield', 'healer', 'drone', 'bomber', 'mech', 'thief', 'charger', 'assassin', 'reaper', 'ice-mage'],
    bossMonster: 'boss',
    bossWave: 100,
    endlessMode: true,
    maxBaseWave: 0,
    monsterHealthMultiplierPerWave: 0.05,
    monsterSpeedMultiplierPerWave: 0.01,
    monsterCountMultiplierPerWave: 0.02,
    maxMonsterCount: 100,
    eliteMonsterChancePerWave: 0.02,
    eliteMonsterHealthMultiplier: 3,
    eliteMonsterSpeedMultiplier: 1.5,
    eliteMonsterRewardMultiplier: 5
  },
  
  lastTime: 0,
  deltaTime: 0
};

const initialTowerTypes = JSON.parse(JSON.stringify(gameData.towerTypes));
const initialMonsterTypes = JSON.parse(JSON.stringify(gameData.monsterTypes));