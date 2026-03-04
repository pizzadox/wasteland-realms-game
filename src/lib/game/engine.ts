// Game Engine for Wasteland Realms - Extended Version
import { 
  GameState, Player, Monster, GameMap, Tile, Position, 
  Stats, MonsterType, Equipment, EquipmentSlot, ItemRarity,
  Quest, QuestObjective, Party, PartyMember, PartyInvite,
  InventoryItem, DropItem, TILE_SIZE, DamageResult, 
  getBaseExpForLevel, getJobExpForLevel, getMaxHp, getMaxSp,
  CombatLogEntry, EquipmentStats, EQUIPMENT_TEMPLATES,
  RARITY_COLORS, RARITY_NAMES, generateEquipmentName,
  MAX_INVENTORY_SIZE
} from './types';

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

// Create initial stats
export function createDefaultStats(): Stats {
  return { STR: 5, AGI: 5, INT: 5, VIT: 5, LUK: 5, DEX: 5 };
}

// Create empty equipment slots
export function createEmptyEquipment(): Record<EquipmentSlot, Equipment | null> {
  return {
    weapon: null,
    armor: null,
    helmet: null,
    accessory: null,
    boots: null,
    gloves: null,
  };
}

// Create new player
export function createPlayer(): Player {
  const stats = createDefaultStats();
  const player: Player = {
    id: generateId(),
    name: 'Пробудившийся',
    position: { x: 20 * TILE_SIZE, y: 15 * TILE_SIZE },
    hp: 100,
    maxHp: 100,
    sp: 50,
    maxSp: 50,
    level: 1,
    stats,
    attackRange: 48,
    moveSpeed: 3,
    attackSpeed: 1,
    baseLevel: 1,
    baseExp: 0,
    baseExpToNext: getBaseExpForLevel(1),
    jobLevel: 1,
    jobExp: 0,
    jobExpToNext: getJobExpForLevel(1),
    statPoints: 0,
    skillPoints: 0,
    job: 'Awakened',
    inventory: [
      { id: generateId(), itemId: 'bandage', name: 'Бинт', type: 'consumable', quantity: 5, icon: '🩹' },
      { id: generateId(), itemId: 'water', name: 'Вода', type: 'consumable', quantity: 3, icon: '💧' },
    ],
    equipment: createEmptyEquipment(),
    gold: 100,
    quests: [],
    party: null,
    partyInvite: null,
  };
  player.maxHp = getMaxHp(player);
  player.maxSp = getMaxSp(player);
  player.hp = player.maxHp;
  player.sp = player.maxSp;
  return player;
}

// Generate equipment item
export function generateEquipment(slot: EquipmentSlot, level: number, rarity: ItemRarity): Equipment {
  const template = EQUIPMENT_TEMPLATES.find(t => t.slot === slot);
  const baseStats = template?.stats || {};
  
  // Scale stats based on level and rarity
  const rarityMultiplier: Record<ItemRarity, number> = {
    common: 1,
    uncommon: 1.3,
    rare: 1.6,
    epic: 2,
    legendary: 2.5,
  };
  
  const multiplier = rarityMultiplier[rarity];
  const scaledStats: EquipmentStats = {};
  
  Object.entries(baseStats).forEach(([key, value]) => {
    if (typeof value === 'number') {
      scaledStats[key as keyof EquipmentStats] = Math.floor(value * multiplier * (1 + level * 0.1));
    }
  });
  
  // Add bonus stats for higher rarities
  if (rarity === 'rare' || rarity === 'epic' || rarity === 'legendary') {
    const bonusStat = ['STR', 'AGI', 'INT', 'VIT', 'LUK', 'DEX'][Math.floor(Math.random() * 6)] as keyof Stats;
    scaledStats[bonusStat] = (scaledStats[bonusStat] || 0) + Math.floor(level * 0.2 * multiplier);
  }
  
  return {
    id: generateId(),
    name: generateEquipmentName(slot, rarity),
    slot,
    rarity,
    levelRequirement: Math.max(1, level - 5),
    stats: scaledStats,
    icon: template?.icon || '📦',
    description: `${RARITY_NAMES[rarity]} предмет. Уровень: ${Math.max(1, level - 5)}+`,
    sellPrice: Math.floor(level * 10 * multiplier),
  };
}

// Generate random loot
export function generateLoot(monsterLevel: number, monsterType: MonsterType): InventoryItem | null {
  const roll = Math.random() * 100;
  
  // Drop chances based on monster type
  const dropChances: Record<MonsterType, { equipment: number; material: number; consumable: number }> = {
    radrat: { equipment: 2, material: 15, consumable: 20 },
    scavenger: { equipment: 5, material: 25, consumable: 15 },
    mutant: { equipment: 10, material: 30, consumable: 10 },
    robot: { equipment: 15, material: 20, consumable: 5 },
    boss: { equipment: 50, material: 40, consumable: 10 },
  };
  
  const chances = dropChances[monsterType];
  
  // Determine rarity for equipment
  const rarityRoll = Math.random() * 100;
  let rarity: ItemRarity = 'common';
  if (monsterType === 'boss') {
    if (rarityRoll < 10) rarity = 'legendary';
    else if (rarityRoll < 30) rarity = 'epic';
    else if (rarityRoll < 60) rarity = 'rare';
    else if (rarityRoll < 85) rarity = 'uncommon';
  } else {
    if (rarityRoll < 2) rarity = 'epic';
    else if (rarityRoll < 8) rarity = 'rare';
    else if (rarityRoll < 25) rarity = 'uncommon';
  }
  
  // Equipment drop
  if (roll < chances.equipment) {
    const slots: EquipmentSlot[] = ['weapon', 'armor', 'helmet', 'accessory', 'boots', 'gloves'];
    const slot = slots[Math.floor(Math.random() * slots.length)];
    const equipment = generateEquipment(slot, monsterLevel, rarity);
    
    return {
      id: generateId(),
      itemId: equipment.id,
      name: equipment.name,
      type: 'equipment',
      quantity: 1,
      icon: equipment.icon,
      equipment,
    };
  }
  
  // Material drop
  if (roll < chances.equipment + chances.material) {
    const materials = [
      { id: 'scrap', name: 'Металлолом', icon: '🔩' },
      { id: 'cloth', name: 'Ткань', icon: '🧵' },
      { id: 'circuit', name: 'Микросхема', icon: '🔌' },
      { id: 'mutant_tissue', name: 'Ткань мутанта', icon: '🧬' },
    ];
    const material = materials[Math.floor(Math.random() * materials.length)];
    
    return {
      id: generateId(),
      itemId: material.id,
      name: material.name,
      type: 'material',
      quantity: Math.floor(Math.random() * 3) + 1,
      icon: material.icon,
    };
  }
  
  // Consumable drop
  if (roll < chances.equipment + chances.material + chances.consumable) {
    const consumables = [
      { id: 'bandage', name: 'Бинт', icon: '🩹' },
      { id: 'water', name: 'Вода', icon: '💧' },
      { id: 'stim', name: 'Стимулятор', icon: '💉' },
      { id: 'radaway', name: 'Антирад', icon: '☢️' },
    ];
    const consumable = consumables[Math.floor(Math.random() * consumables.length)];
    
    return {
      id: generateId(),
      itemId: consumable.id,
      name: consumable.name,
      type: 'consumable',
      quantity: Math.floor(Math.random() * 2) + 1,
      icon: consumable.icon,
    };
  }
  
  return null;
}

// Create monster from template
export function createMonster(type: MonsterType, position: Position, level: number = 1): Monster {
  const template = MONSTER_TEMPLATES[type];
  const levelMultiplier = 1 + (level - 1) * 0.15;
  
  return {
    id: generateId(),
    name: template.name,
    position: { ...position },
    hp: Math.floor(template.baseHp * levelMultiplier),
    maxHp: Math.floor(template.baseHp * levelMultiplier),
    sp: 0,
    maxSp: 0,
    level,
    stats: {
      STR: Math.floor(5 + level * 2),
      AGI: Math.floor(3 + level),
      INT: 1,
      VIT: Math.floor(4 + level),
      LUK: Math.floor(2 + level / 2),
      DEX: Math.floor(4 + level),
    },
    attackRange: type === 'boss' ? 80 : 40,
    moveSpeed: template.speed,
    attackSpeed: type === 'boss' ? 0.6 : 0.8,
    monsterType: type,
    aggro: false,
    respawnTime: type === 'boss' ? 300000 : 10000,
    baseExpReward: Math.floor(template.baseExp * levelMultiplier),
    jobExpReward: Math.floor(template.baseJobExp * levelMultiplier),
    goldReward: [5 + level * 2, 20 + level * 5],
    dropTable: [],
  };
}

// Generate map
export function generateMap(): GameMap {
  const tiles: Tile[][] = [];
  
  for (let y = 0; y < 30; y++) {
    tiles[y] = [];
    for (let x = 0; x < 40; x++) {
      let type: Tile['type'] = 'dirt';
      let walkable = true;
      
      const noise = Math.random();
      
      if ((x < 3 || x > 36) && y > 10 && y < 20) {
        type = 'water';
        walkable = false;
      }
      else if (noise > 0.92 && x > 5 && x < 35 && y > 3 && y < 27) {
        type = 'ruins';
        walkable = false;
      }
      else if ((y === 7 || y === 22) && x > 3 && x < 37) {
        type = 'concrete';
      }
      else if (noise > 0.7 && noise <= 0.85) {
        type = 'grass';
      }
      else if (noise > 0.85 && noise <= 0.92) {
        type = 'sand';
      }
      else if (noise > 0.97) {
        type = 'rock';
        walkable = false;
      }
      
      tiles[y][x] = { type, walkable, x, y };
    }
  }
  
  const monsterSpawns = [
    { type: 'radrat' as MonsterType, position: { x: 10 * TILE_SIZE, y: 10 * TILE_SIZE }, respawnTime: 5000 },
    { type: 'radrat' as MonsterType, position: { x: 15 * TILE_SIZE, y: 8 * TILE_SIZE }, respawnTime: 5000 },
    { type: 'radrat' as MonsterType, position: { x: 25 * TILE_SIZE, y: 12 * TILE_SIZE }, respawnTime: 5000 },
    { type: 'radrat' as MonsterType, position: { x: 30 * TILE_SIZE, y: 18 * TILE_SIZE }, respawnTime: 5000 },
    { type: 'scavenger' as MonsterType, position: { x: 12 * TILE_SIZE, y: 20 * TILE_SIZE }, respawnTime: 10000 },
    { type: 'scavenger' as MonsterType, position: { x: 28 * TILE_SIZE, y: 22 * TILE_SIZE }, respawnTime: 10000 },
    { type: 'mutant' as MonsterType, position: { x: 35 * TILE_SIZE, y: 25 * TILE_SIZE }, respawnTime: 20000 },
    { type: 'robot' as MonsterType, position: { x: 5 * TILE_SIZE, y: 5 * TILE_SIZE }, respawnTime: 30000 },
    { type: 'boss' as MonsterType, position: { x: 35 * TILE_SIZE, y: 5 * TILE_SIZE }, respawnTime: 60000 },
  ];
  
  const npcs = [
    { id: 'npc1', name: 'Старик Моро', position: { x: 18 * TILE_SIZE, y: 14 * TILE_SIZE }, type: 'quest' as const, quests: ['quest1', 'quest2'] },
    { id: 'npc2', name: 'Торговец Рик', position: { x: 22 * TILE_SIZE, y: 14 * TILE_SIZE }, type: 'merchant' as const },
  ];
  
  return {
    width: 40,
    height: 30,
    tiles,
    spawnPoints: [{ x: 20 * TILE_SIZE, y: 15 * TILE_SIZE }],
    monsterSpawns,
    npcs,
  };
}

// Calculate damage with equipment bonuses
export function calculateDamage(attacker: { stats: Stats; level: number; equipment?: Record<EquipmentSlot, Equipment | null> }, defender: { stats: Stats; level: number }): DamageResult {
  const hitChance = Math.min(95, 75 + attacker.stats.DEX - defender.stats.AGI / 2);
  
  if (Math.random() * 100 > hitChance) {
    return { damage: 0, isCritical: false, isMiss: true };
  }
  
  // Get equipment attack bonus
  let attackBonus = 0;
  let critBonus = 0;
  if (attacker.equipment) {
    Object.values(attacker.equipment).forEach(equip => {
      if (equip) {
        attackBonus += equip.stats.attack || 0;
        critBonus += equip.stats.critChance || 0;
      }
    });
  }
  
  const baseDamage = attacker.stats.STR * 2 + attacker.level * 1.5 + attackBonus;
  const defense = defender.stats.VIT * 0.5 + defender.level * 0.3;
  
  let damage = Math.max(1, Math.floor(baseDamage - defense + Math.random() * 5));
  
  // Critical hit
  const critChance = Math.min(50, attacker.stats.LUK / 3 + critBonus);
  const isCritical = Math.random() * 100 < critChance;
  
  if (isCritical) {
    damage = Math.floor(damage * 1.5);
  }
  
  return { damage, isCritical, isMiss: false };
}

// Distance between positions
export function distance(a: Position, b: Position): number {
  return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
}

// Check if walkable
export function isWalkable(map: GameMap, x: number, y: number): boolean {
  const tileX = Math.floor(x / TILE_SIZE);
  const tileY = Math.floor(y / TILE_SIZE);
  
  if (tileX < 0 || tileX >= map.width || tileY < 0 || tileY >= map.height) {
    return false;
  }
  
  return map.tiles[tileY][tileX].walkable;
}

// Level up check
export function checkLevelUp(player: Player): { baseLevelUp: boolean; jobLevelUp: boolean } {
  let baseLevelUp = false;
  let jobLevelUp = false;
  
  if (player.baseExp >= player.baseExpToNext && player.baseLevel < 150) {
    baseLevelUp = true;
  }
  
  if (player.jobExp >= player.jobExpToNext && player.jobLevel < 50) {
    jobLevelUp = true;
  }
  
  return { baseLevelUp, jobLevelUp };
}

// Apply level up
export function applyLevelUp(player: Player): Player {
  const newPlayer = { ...player };
  
  if (newPlayer.baseExp >= newPlayer.baseExpToNext && newPlayer.baseLevel < 150) {
    newPlayer.baseLevel++;
    newPlayer.baseExp -= newPlayer.baseExpToNext;
    newPlayer.baseExpToNext = getBaseExpForLevel(newPlayer.baseLevel);
    newPlayer.statPoints += 3;
    newPlayer.maxHp = getMaxHp(newPlayer);
    newPlayer.maxSp = getMaxSp(newPlayer);
    newPlayer.hp = newPlayer.maxHp;
    newPlayer.sp = newPlayer.maxSp;
  }
  
  if (newPlayer.jobExp >= newPlayer.jobExpToNext && newPlayer.jobLevel < 50) {
    newPlayer.jobLevel++;
    newPlayer.jobExp -= newPlayer.jobExpToNext;
    newPlayer.jobExpToNext = getJobExpForLevel(newPlayer.jobLevel);
    newPlayer.skillPoints += 1;
  }
  
  return newPlayer;
}

// Add combat log
export function addCombatLog(log: CombatLogEntry[], message: string, type: CombatLogEntry['type']): CombatLogEntry[] {
  const newEntry: CombatLogEntry = {
    id: generateId(),
    timestamp: Date.now(),
    message,
    type,
  };
  return [...log.slice(-49), newEntry];
}

// Get tile color
export function getTileColor(type: Tile['type']): string {
  switch (type) {
    case 'dirt': return '#4A3C2A';
    case 'grass': return '#3D5A3D';
    case 'concrete': return '#5A5A5A';
    case 'water': return '#2A4A6A';
    case 'ruins': return '#3A3A3A';
    case 'sand': return '#8B7355';
    case 'rock': return '#6B6B6B';
    default: return '#4A3C2A';
  }
}

// Create default quests
export function createDefaultQuests(): Quest[] {
  return [
    {
      id: 'quest1',
      name: 'Очистка от крыс',
      description: 'Убейте 5 радокрыс в окрестностях убежища.',
      status: 'available',
      objectives: [{ type: 'kill', target: 'radrat', current: 0, required: 5, description: 'Убить радокрыс' }],
      rewards: { exp: 50, jobExp: 30, gold: 50, items: [{ itemId: 'bandage', name: 'Бинт', quantity: 3, icon: '🩹' }] },
      levelRequirement: 1,
      giver: 'Старик Моро',
      location: 'Убежище 17',
    },
    {
      id: 'quest2',
      name: 'Сбор материалов',
      description: 'Соберите 10 единиц металлолома.',
      status: 'available',
      objectives: [{ type: 'collect', target: 'scrap', current: 0, required: 10, description: 'Металлолом' }],
      rewards: { exp: 100, jobExp: 50, gold: 100 },
      levelRequirement: 3,
      giver: 'Старик Моро',
      location: 'Убежище 17',
    },
    {
      id: 'quest3',
      name: 'Охота на мусорщиков',
      description: 'Убейте 3 мусорщиков.',
      status: 'available',
      objectives: [{ type: 'kill', target: 'scavenger', current: 0, required: 3, description: 'Убить мусорщиков' }],
      rewards: { 
        exp: 200, 
        jobExp: 100, 
        gold: 150, 
        items: [{ itemId: 'weapon_uncommon', name: 'Охотничий нож', quantity: 1, icon: '⚔️' }] 
      },
      levelRequirement: 5,
      giver: 'Старик Моро',
      location: 'Убежище 17',
    },
  ];
}

// Create party
export function createParty(leader: Player): Party {
  return {
    id: generateId(),
    name: `Отряд ${leader.name}`,
    leaderId: leader.id,
    members: [{
      id: leader.id,
      name: leader.name,
      level: leader.baseLevel,
      job: leader.job,
      hp: leader.hp,
      maxHp: leader.maxHp,
      position: leader.position,
      isLeader: true,
      isOnline: true,
    }],
    maxSize: 6,
    expBonus: 0.2,
    lootMode: 'round',
  };
}

// Calculate party exp bonus
export function calculatePartyExpBonus(memberCount: number): number {
  return 0.1 * (memberCount - 1) + 0.1; // 10% per member, minimum 10%
}

// Import MONSTER_TEMPLATES for this file
import { MONSTER_TEMPLATES } from './types';
