// Game Types for Wasteland Realms - Extended Version

// === BASIC TYPES ===

export interface Stats {
  STR: number;
  AGI: number;
  INT: number;
  VIT: number;
  LUK: number;
  DEX: number;
}

export interface Position {
  x: number;
  y: number;
}

// === EQUIPMENT SYSTEM ===

export type EquipmentSlot = 'weapon' | 'armor' | 'helmet' | 'accessory' | 'boots' | 'gloves';

export interface EquipmentStats {
  STR?: number;
  AGI?: number;
  INT?: number;
  VIT?: number;
  LUK?: number;
  DEX?: number;
  attack?: number;
  defense?: number;
  attackSpeed?: number;
  critChance?: number;
  hpBonus?: number;
  spBonus?: number;
}

export interface Equipment {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: ItemRarity;
  levelRequirement: number;
  stats: EquipmentStats;
  icon: string;
  description: string;
  sellPrice: number;
}

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export const RARITY_COLORS: Record<ItemRarity, string> = {
  common: '#9CA3AF',
  uncommon: '#22C55E',
  rare: '#3B82F6',
  epic: '#A855F7',
  legendary: '#F59E0B',
};

export const RARITY_NAMES: Record<ItemRarity, string> = {
  common: 'Обычный',
  uncommon: 'Необычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

// === INVENTORY ===

export interface InventoryItem {
  id: string;
  itemId: string;
  name: string;
  type: 'consumable' | 'material' | 'equipment';
  quantity: number;
  icon: string;
  equipment?: Equipment;
}

// === QUEST SYSTEM ===

export type QuestType = 'kill' | 'collect' | 'explore' | 'talk';
export type QuestStatus = 'available' | 'active' | 'completed' | 'claimed';

export interface QuestObjective {
  type: QuestType;
  target: string;
  current: number;
  required: number;
  description: string;
}

export interface QuestReward {
  exp?: number;
  jobExp?: number;
  gold?: number;
  items?: { itemId: string; name: string; quantity: number; icon: string }[];
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  status: QuestStatus;
  objectives: QuestObjective[];
  rewards: QuestReward;
  levelRequirement: number;
  giver: string;
  location: string;
}

// === PARTY SYSTEM ===

export interface PartyMember {
  id: string;
  name: string;
  level: number;
  job: PlayerJob;
  hp: number;
  maxHp: number;
  position: Position;
  isLeader: boolean;
  isOnline: boolean;
}

export interface Party {
  id: string;
  name: string;
  leaderId: string;
  members: PartyMember[];
  maxSize: number;
  expBonus: number;
  lootMode: 'free' | 'round' | 'leader';
}

export interface PartyInvite {
  partyId: string;
  partyName: string;
  leaderName: string;
  timestamp: number;
}

// === ENTITIES ===

export interface Entity {
  id: string;
  name: string;
  position: Position;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  level: number;
  stats: Stats;
  attackRange: number;
  moveSpeed: number;
  attackSpeed: number;
}

export interface Player extends Entity {
  baseLevel: number;
  baseExp: number;
  baseExpToNext: number;
  jobLevel: number;
  jobExp: number;
  jobExpToNext: number;
  statPoints: number;
  skillPoints: number;
  job: PlayerJob;
  inventory: InventoryItem[];
  equipment: Record<EquipmentSlot, Equipment | null>;
  gold: number;
  quests: Quest[];
  party: Party | null;
  partyInvite: PartyInvite | null;
}

export interface Monster extends Entity {
  monsterType: MonsterType;
  aggro: boolean;
  respawnTime: number;
  baseExpReward: number;
  jobExpReward: number;
  goldReward: [number, number];
  dropTable: DropItem[];
}

export type MonsterType = 'radrat' | 'scavenger' | 'mutant' | 'robot' | 'boss';

export interface MonsterTemplate {
  type: MonsterType;
  name: string;
  baseHp: number;
  baseDamage: number;
  baseDefense: number;
  baseExp: number;
  baseJobExp: number;
  color: string;
  size: number;
  speed: number;
}

export interface DropItem {
  itemId: string;
  name: string;
  type: 'consumable' | 'material' | 'equipment';
  chance: number;
  icon: string;
  equipmentData?: Partial<Equipment>;
}

export type PlayerJob = 'Awakened' | 'Stalker' | 'Raider' | 'Medic' | 'Technician' | 'Merchant' | 'Scavenger';

export interface DamageResult {
  damage: number;
  isCritical: boolean;
  isMiss: boolean;
}

export interface CombatLogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'damage' | 'heal' | 'info' | 'levelup' | 'loot' | 'quest' | 'party' | 'equipment';
}

export interface Tile {
  type: TileType;
  walkable: boolean;
  x: number;
  y: number;
}

export type TileType = 'dirt' | 'grass' | 'concrete' | 'water' | 'ruins' | 'sand' | 'rock';

export interface GameMap {
  width: number;
  height: number;
  tiles: Tile[][];
  spawnPoints: Position[];
  monsterSpawns: MonsterSpawn[];
  npcs: NPC[];
}

export interface MonsterSpawn {
  type: MonsterType;
  position: Position;
  respawnTime: number;
}

export interface NPC {
  id: string;
  name: string;
  position: Position;
  type: 'quest' | 'merchant' | 'storage';
  quests?: string[];
  dialog?: string;
}

export interface GameState {
  player: Player;
  monsters: Monster[];
  map: GameMap;
  combatLog: CombatLogEntry[];
  targetMonster: Monster | null;
  isPaused: boolean;
  gameTime: number;
}

// === CONSTANTS ===

export const TILE_SIZE = 48;
export const MAP_WIDTH = 40;
export const MAP_HEIGHT = 30;
export const MAX_INVENTORY_SIZE = 24;

export const EQUIPMENT_SLOT_NAMES: Record<EquipmentSlot, string> = {
  weapon: 'Оружие',
  armor: 'Броня',
  helmet: 'Шлем',
  accessory: 'Аксессуар',
  boots: 'Сапоги',
  gloves: 'Перчатки',
};

export const MONSTER_TEMPLATES: Record<MonsterType, MonsterTemplate> = {
  radrat: {
    type: 'radrat',
    name: 'Радокрыса',
    baseHp: 30,
    baseDamage: 5,
    baseDefense: 1,
    baseExp: 15,
    baseJobExp: 10,
    color: '#8B4513',
    size: 24,
    speed: 2.5,
  },
  scavenger: {
    type: 'scavenger',
    name: 'Мусорщик',
    baseHp: 80,
    baseDamage: 12,
    baseDefense: 5,
    baseExp: 45,
    baseJobExp: 30,
    color: '#4A4A4A',
    size: 32,
    speed: 1.8,
  },
  mutant: {
    type: 'mutant',
    name: 'Мутант',
    baseHp: 200,
    baseDamage: 25,
    baseDefense: 15,
    baseExp: 120,
    baseJobExp: 80,
    color: '#2E8B2E',
    size: 40,
    speed: 1.2,
  },
  robot: {
    type: 'robot',
    name: 'Дрон Стража',
    baseHp: 350,
    baseDamage: 40,
    baseDefense: 25,
    baseExp: 250,
    baseJobExp: 150,
    color: '#708090',
    size: 36,
    speed: 1.5,
  },
  boss: {
    type: 'boss',
    name: 'Владыка Пустоши',
    baseHp: 1500,
    baseDamage: 80,
    baseDefense: 50,
    baseExp: 1000,
    baseJobExp: 600,
    color: '#8B0000',
    size: 60,
    speed: 0.8,
  },
};

export const STAT_COSTS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4];
export const MAX_STAT = 99;
export const MAX_BASE_LEVEL = 150;
export const MAX_JOB_LEVEL = 50;

export function getBaseExpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

export function getJobExpForLevel(level: number): number {
  return Math.floor(50 * Math.pow(1.12, level - 1));
}

export function getMaxHp(player: Player): number {
  const vitBonus = player.stats.VIT * 10;
  const levelBonus = player.baseLevel * 5;
  const equipmentBonus = getEquipmentStats(player).hpBonus || 0;
  return 100 + vitBonus + levelBonus + equipmentBonus;
}

export function getMaxSp(player: Player): number {
  const intBonus = player.stats.INT * 5;
  const levelBonus = player.baseLevel * 2;
  const equipmentBonus = getEquipmentStats(player).spBonus || 0;
  return 50 + intBonus + levelBonus + equipmentBonus;
}

export function getEquipmentStats(player: Player): EquipmentStats {
  const combined: EquipmentStats = {};
  
  Object.values(player.equipment).forEach(equip => {
    if (!equip) return;
    Object.entries(equip.stats).forEach(([key, value]) => {
      if (value !== undefined) {
        combined[key as keyof EquipmentStats] = (combined[key as keyof EquipmentStats] || 0) + value;
      }
    });
  });
  
  return combined;
}

export function getTotalStats(player: Player): Stats {
  const equipStats = getEquipmentStats(player);
  return {
    STR: player.stats.STR + (equipStats.STR || 0),
    AGI: player.stats.AGI + (equipStats.AGI || 0),
    INT: player.stats.INT + (equipStats.INT || 0),
    VIT: player.stats.VIT + (equipStats.VIT || 0),
    LUK: player.stats.LUK + (equipStats.LUK || 0),
    DEX: player.stats.DEX + (equipStats.DEX || 0),
  };
}

// === EQUIPMENT TEMPLATES ===

export const EQUIPMENT_TEMPLATES: Partial<Equipment>[] = [
  // Weapons
  { slot: 'weapon', stats: { attack: 5 }, icon: '🗡️' },
  { slot: 'weapon', stats: { attack: 12, critChance: 5 }, icon: '⚔️' },
  { slot: 'weapon', stats: { attack: 25, STR: 3 }, icon: '🔱' },
  { slot: 'weapon', stats: { attack: 50, STR: 5, critChance: 10 }, icon: '💀' },
  // Armor
  { slot: 'armor', stats: { defense: 5, VIT: 2 }, icon: '🥋' },
  { slot: 'armor', stats: { defense: 15, VIT: 5, hpBonus: 50 }, icon: '🛡️' },
  { slot: 'armor', stats: { defense: 30, VIT: 8, hpBonus: 100 }, icon: '🦺' },
  // Helmets
  { slot: 'helmet', stats: { defense: 3, VIT: 1 }, icon: '🪖' },
  { slot: 'helmet', stats: { defense: 8, VIT: 3, LUK: 2 }, icon: '⛑️' },
  // Accessories
  { slot: 'accessory', stats: { LUK: 5, critChance: 3 }, icon: '💍' },
  { slot: 'accessory', stats: { AGI: 5, attackSpeed: 0.1 }, icon: '📿' },
  // Boots
  { slot: 'boots', stats: { AGI: 3 }, icon: '👢' },
  { slot: 'boots', stats: { AGI: 5, VIT: 2 }, icon: '🥾' },
  // Gloves
  { slot: 'gloves', stats: { DEX: 3, attack: 2 }, icon: '🧤' },
  { slot: 'gloves', stats: { DEX: 5, critChance: 5 }, icon: '🤜' },
];

export const EQUIPMENT_NAMES: Record<EquipmentSlot, string[]> = {
  weapon: ['Ржавый нож', 'Охотничий нож', 'Меч рейдера', 'Клинок пустоши', 'Легендарный меч'],
  armor: ['Рваная одежда', 'Кожаная броня', 'Броня рейдера', 'Силовая броня'],
  helmet: ['Бандана', 'Шлем из шины', 'Тактический шлем'],
  accessory: ['Счастливая монета', 'Кулон выжившего', 'Кольцо удачи'],
  boots: 'Рваные сапоги,Сапоги странника,Тяжёлые ботинки'.split(','),
  gloves: 'Рабочие перчатки,Перчатки вора,Боевые кастеты'.split(','),
};

export function generateEquipmentName(slot: EquipmentSlot, rarity: ItemRarity): string {
  const names = EQUIPMENT_NAMES[slot];
  const index = Math.min(
    ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(rarity),
    names.length - 1
  );
  return names[index];
}
