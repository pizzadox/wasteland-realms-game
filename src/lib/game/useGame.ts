// Game State Hook for Wasteland Realms - Extended Version
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  GameState, Player, Monster, Position, CombatLogEntry, MonsterType,
  Equipment, EquipmentSlot, ItemRarity, InventoryItem, Quest, QuestStatus,
  Party, PartyInvite, QuestObjective, TILE_SIZE, RARITY_COLORS, RARITY_NAMES,
  getMaxHp, getMaxSp
} from './types';
import {
  createPlayer, createMonster, generateMap, calculateDamage,
  distance, isWalkable, checkLevelUp, applyLevelUp, addCombatLog, generateId,
  generateLoot, createDefaultQuests, createParty
} from './engine';

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const map = generateMap();
    const initialMonsters: Monster[] = map.monsterSpawns.map((spawn, index) => 
      createMonster(spawn.type, { ...spawn.position }, Math.floor(index / 3) + 1)
    );
    const player = createPlayer();
    player.quests = createDefaultQuests();
    
    return {
      player,
      monsters: initialMonsters,
      map,
      combatLog: [{ id: generateId(), timestamp: Date.now(), message: 'Добро пожаловать в Wasteland Realms!', type: 'info' }],
      targetMonster: null,
      isPaused: false,
      gameTime: 0,
    };
  });

  const monsterRespawnTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Move player
  const movePlayer = useCallback((dx: number, dy: number) => {
    setGameState(prev => {
      if (prev.isPaused) return prev;
      
      const newX = prev.player.position.x + dx * prev.player.moveSpeed;
      const newY = prev.player.position.y + dy * prev.player.moveSpeed;
      
      const mapPixelWidth = prev.map.width * TILE_SIZE;
      const mapPixelHeight = prev.map.height * TILE_SIZE;
      
      if (newX < 20 || newX > mapPixelWidth - 20 || newY < 20 || newY > mapPixelHeight - 20) {
        return prev;
      }
      
      if (!isWalkable(prev.map, newX, newY)) {
        return prev;
      }
      
      return {
        ...prev,
        player: { ...prev.player, position: { x: newX, y: newY } },
      };
    });
  }, []);

  // Move to position
  const movePlayerTo = useCallback((targetX: number, targetY: number) => {
    setGameState(prev => {
      if (prev.isPaused) return prev;
      
      const clickedMonster = prev.monsters.find(m => 
        distance(m.position, { x: targetX, y: targetY }) < 40
      );
      
      if (clickedMonster) {
        return { ...prev, targetMonster: clickedMonster };
      }
      
      if (!isWalkable(prev.map, targetX, targetY)) {
        return prev;
      }
      
      return {
        ...prev,
        player: { ...prev.player, position: { x: targetX, y: targetY } },
        targetMonster: null,
      };
    });
  }, []);

  // Add item to inventory
  const addItemToInventory = useCallback((item: InventoryItem): boolean => {
    let added = false;
    
    setGameState(prev => {
      const newInventory = [...prev.player.inventory];
      
      // Check if stackable and already exists
      if (item.type !== 'equipment') {
        const existingIndex = newInventory.findIndex(i => i.itemId === item.itemId);
        if (existingIndex !== -1) {
          newInventory[existingIndex] = {
            ...newInventory[existingIndex],
            quantity: newInventory[existingIndex].quantity + item.quantity,
          };
          added = true;
          return {
            ...prev,
            player: { ...prev.player, inventory: newInventory },
          };
        }
      }
      
      // Add as new item if space available
      if (newInventory.length < 24) {
        newInventory.push(item);
        added = true;
        return {
          ...prev,
          player: { ...prev.player, inventory: newInventory },
        };
      }
      
      return prev;
    });
    
    return added;
  }, []);

  // Attack monster
  const attackMonster = useCallback((monsterId: string) => {
    setGameState(prev => {
      const monster = prev.monsters.find(m => m.id === monsterId);
      if (!monster) return prev;
      
      const dist = distance(prev.player.position, monster.position);
      if (dist > prev.player.attackRange + 20) {
        return {
          ...prev,
          targetMonster: monster,
          combatLog: addCombatLog(prev.combatLog, 'Цель слишком далеко!', 'info'),
        };
      }
      
      const result = calculateDamage(prev.player, monster);
      let newLog = prev.combatLog;
      
      if (result.isMiss) {
        newLog = addCombatLog(newLog, `Промах по ${monster.name}!`, 'damage');
      } else {
        const critText = result.isCritical ? ' (КРИТ!)' : '';
        newLog = addCombatLog(newLog, `Удар по ${monster.name}: ${result.damage}${critText}`, 'damage');
      }
      
      const newHp = monster.hp - (result.isMiss ? 0 : result.damage);
      
      if (newHp <= 0) {
        // Monster died
        const goldReward = Math.floor(
          Math.random() * (monster.goldReward[1] - monster.goldReward[0]) + monster.goldReward[0]
        );
        
        let newPlayer = {
          ...prev.player,
          baseExp: prev.player.baseExp + monster.baseExpReward,
          jobExp: prev.player.jobExp + monster.jobExpReward,
          gold: prev.player.gold + goldReward,
        };
        
        // Party exp bonus
        if (prev.player.party) {
          const bonus = prev.player.party.expBonus;
          newPlayer.baseExp = Math.floor(newPlayer.baseExp * (1 + bonus));
          newPlayer.jobExp = Math.floor(newPlayer.jobExp * (1 + bonus));
        }
        
        newLog = addCombatLog(newLog, `${monster.name} повержен! +${monster.baseExpReward} XP, +${goldReward} золота`, 'loot');
        
        // Generate loot
        const loot = generateLoot(monster.level, monster.monsterType);
        if (loot) {
          const rarityName = loot.equipment ? RARITY_NAMES[loot.equipment.rarity] : '';
          const lootName = loot.equipment ? 
            `${loot.name} [${rarityName}]` : 
            `${loot.name} x${loot.quantity}`;
          
          // Try to add to inventory
          if (prev.player.inventory.length < 24) {
            newPlayer.inventory = [...newPlayer.inventory, loot];
            newLog = addCombatLog(newLog, `Получено: ${lootName}`, 'loot');
          } else {
            newLog = addCombatLog(newLog, `Инвентарь полон! Не удалось подобрать: ${lootName}`, 'info');
          }
        }
        
        // Update quest objectives
        let updatedQuests = [...newPlayer.quests];
        updatedQuests = updatedQuests.map(quest => {
          if (quest.status !== 'active') return quest;
          
          const newObjectives = quest.objectives.map(obj => {
            if (obj.type === 'kill' && obj.target === monster.monsterType && obj.current < obj.required) {
              return { ...obj, current: obj.current + 1 };
            }
            return obj;
          });
          
          const isComplete = newObjectives.every(o => o.current >= o.required);
          
          return {
            ...quest,
            objectives: newObjectives,
            status: isComplete ? 'completed' : quest.status,
          };
        });
        
        // Notify about quest completion
        updatedQuests.filter(q => q.status === 'completed').forEach(quest => {
          newLog = addCombatLog(newLog, `🎯 Квест "${quest.name}" выполнен! Вернитесь к ${quest.giver}`, 'quest');
        });
        
        newPlayer.quests = updatedQuests;
        
        // Check level up
        const levelUp = checkLevelUp(newPlayer);
        if (levelUp.baseLevelUp || levelUp.jobLevelUp) {
          newPlayer = applyLevelUp(newPlayer);
          if (levelUp.baseLevelUp) {
            newLog = addCombatLog(newLog, `⬆️ Уровень повышен! Base Lv.${newPlayer.baseLevel}! +3 очка характеристик`, 'levelup');
          }
          if (levelUp.jobLevelUp) {
            newLog = addCombatLog(newLog, `⬆️ Job Level повышен! Job Lv.${newPlayer.jobLevel}! +1 очко навыков`, 'levelup');
          }
        }
        
        // Respawn timer
        const spawnInfo = prev.map.monsterSpawns.find(s => 
          distance(s.position, monster.position) < TILE_SIZE
        );
        
        if (spawnInfo) {
          const timer = setTimeout(() => {
            setGameState(p => ({
              ...p,
              monsters: [...p.monsters, createMonster(spawnInfo.type, { ...spawnInfo.position }, monster.level)],
            }));
          }, spawnInfo.respawnTime);
          monsterRespawnTimers.current.set(monster.id, timer);
        }
        
        return {
          ...prev,
          player: newPlayer,
          monsters: prev.monsters.filter(m => m.id !== monsterId),
          combatLog: newLog,
          targetMonster: null,
        };
      }
      
      // Counter attack
      const counterResult = calculateDamage(monster, prev.player);
      let playerHp = prev.player.hp;
      
      if (!counterResult.isMiss) {
        playerHp = Math.max(0, prev.player.hp - counterResult.damage);
        newLog = addCombatLog(newLog, `${monster.name} атакует: ${counterResult.damage} урона`, 'damage');
        
        if (playerHp <= 0) {
          newLog = addCombatLog(newLog, '💀 Вы погибли! Возрождение...', 'damage');
          
          setTimeout(() => {
            setGameState(p => ({
              ...p,
              player: {
                ...p.player,
                hp: p.player.maxHp,
                sp: p.player.maxSp,
                position: { x: 20 * TILE_SIZE, y: 15 * TILE_SIZE },
                baseExp: Math.max(0, p.player.baseExp - Math.floor(p.player.baseExpToNext * 0.1)),
              },
              combatLog: addCombatLog(p.combatLog, 'Вы возродились в безопасной зоне.', 'info'),
            }));
          }, 2000);
        }
      }
      
      return {
        ...prev,
        player: { ...prev.player, hp: playerHp },
        monsters: prev.monsters.map(m => m.id === monsterId ? { ...m, hp: newHp } : m),
        combatLog: newLog,
        targetMonster: monster,
      };
    });
  }, []);

  // Upgrade stat
  const upgradeStat = useCallback((stat: keyof Player['stats']) => {
    setGameState(prev => {
      if (prev.player.statPoints <= 0) return prev;
      if (prev.player.stats[stat] >= 99) return prev;
      
      const newPlayer = {
        ...prev.player,
        statPoints: prev.player.statPoints - 1,
        stats: { ...prev.player.stats, [stat]: prev.player.stats[stat] + 1 },
      };
      
      newPlayer.maxHp = getMaxHp(newPlayer);
      newPlayer.maxSp = getMaxSp(newPlayer);
      
      return { ...prev, player: newPlayer };
    });
  }, []);

  // Equip item
  const equipItem = useCallback((itemId: string) => {
    setGameState(prev => {
      const itemIndex = prev.player.inventory.findIndex(i => i.id === itemId);
      if (itemIndex === -1) return prev;
      
      const item = prev.player.inventory[itemIndex];
      if (item.type !== 'equipment' || !item.equipment) return prev;
      
      const equipment = item.equipment;
      
      // Check level requirement
      if (prev.player.baseLevel < equipment.levelRequirement) {
        return {
          ...prev,
          combatLog: addCombatLog(prev.combatLog, `Требуется уровень ${equipment.levelRequirement}!`, 'info'),
        };
      }
      
      const slot = equipment.slot;
      const currentEquipped = prev.player.equipment[slot];
      
      let newInventory = [...prev.player.inventory];
      
      // Remove item from inventory
      newInventory.splice(itemIndex, 1);
      
      // Add currently equipped item back to inventory if exists
      if (currentEquipped) {
        newInventory.push({
          id: generateId(),
          itemId: currentEquipped.id,
          name: currentEquipped.name,
          type: 'equipment',
          quantity: 1,
          icon: currentEquipped.icon,
          equipment: currentEquipped,
        });
      }
      
      const newPlayer = {
        ...prev.player,
        inventory: newInventory,
        equipment: { ...prev.player.equipment, [slot]: equipment },
      };
      
      // Recalculate HP/SP with new equipment
      newPlayer.maxHp = getMaxHp(newPlayer);
      newPlayer.maxSp = getMaxSp(newPlayer);
      
      return {
        ...prev,
        player: newPlayer,
        combatLog: addCombatLog(prev.combatLog, `Экипировано: ${equipment.name}`, 'equipment'),
      };
    });
  }, []);

  // Unequip item
  const unequipItem = useCallback((slot: EquipmentSlot) => {
    setGameState(prev => {
      const equipment = prev.player.equipment[slot];
      if (!equipment) return prev;
      
      if (prev.player.inventory.length >= 24) {
        return {
          ...prev,
          combatLog: addCombatLog(prev.combatLog, 'Инвентарь полон!', 'info'),
        };
      }
      
      const newInventory = [...prev.player.inventory, {
        id: generateId(),
        itemId: equipment.id,
        name: equipment.name,
        type: 'equipment' as const,
        quantity: 1,
        icon: equipment.icon,
        equipment,
      }];
      
      const newPlayer = {
        ...prev.player,
        inventory: newInventory,
        equipment: { ...prev.player.equipment, [slot]: null },
      };
      
      newPlayer.maxHp = getMaxHp(newPlayer);
      newPlayer.maxSp = getMaxSp(newPlayer);
      newPlayer.hp = Math.min(newPlayer.hp, newPlayer.maxHp);
      newPlayer.sp = Math.min(newPlayer.sp, newPlayer.maxSp);
      
      return {
        ...prev,
        player: newPlayer,
        combatLog: addCombatLog(prev.combatLog, `Снято: ${equipment.name}`, 'equipment'),
      };
    });
  }, []);

  // Use item
  const useItem = useCallback((itemId: string) => {
    setGameState(prev => {
      const item = prev.player.inventory.find(i => i.id === itemId);
      if (!item || item.quantity <= 0) return prev;
      
      let newPlayer = { ...prev.player };
      let newLog = prev.combatLog;
      
      switch (item.itemId) {
        case 'bandage':
          const heal = Math.min(30, newPlayer.maxHp - newPlayer.hp);
          newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + 30);
          newLog = addCombatLog(newLog, `Использован Бинт: +${heal} HP`, 'heal');
          break;
        case 'water':
          const spRecover = Math.min(20, newPlayer.maxSp - newPlayer.sp);
          newPlayer.sp = Math.min(newPlayer.maxSp, newPlayer.sp + 20);
          newLog = addCombatLog(newLog, `Выпита Вода: +${spRecover} SP`, 'heal');
          break;
        case 'stim':
          const stimHeal = Math.min(50, newPlayer.maxHp - newPlayer.hp);
          newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + 50);
          newLog = addCombatLog(newLog, `Использован Стимулятор: +${stimHeal} HP`, 'heal');
          break;
        case 'radaway':
          newLog = addCombatLog(newLog, `Использован Антирад: радиация снижена`, 'heal');
          break;
        default:
          if (item.type === 'equipment') {
            // Equip instead of use
            return prev;
          }
      }
      
      newPlayer.inventory = newPlayer.inventory.map(i => 
        i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      ).filter(i => i.quantity > 0);
      
      return { ...prev, player: newPlayer, combatLog: newLog };
    });
  }, []);

  // Accept quest
  const acceptQuest = useCallback((questId: string) => {
    setGameState(prev => {
      const quest = prev.player.quests.find(q => q.id === questId);
      if (!quest || quest.status !== 'available') return prev;
      
      if (prev.player.baseLevel < quest.levelRequirement) {
        return {
          ...prev,
          combatLog: addCombatLog(prev.combatLog, `Требуется уровень ${quest.levelRequirement}!`, 'info'),
        };
      }
      
      const updatedQuests = prev.player.quests.map(q =>
        q.id === questId ? { ...q, status: 'active' as QuestStatus } : q
      );
      
      return {
        ...prev,
        player: { ...prev.player, quests: updatedQuests },
        combatLog: addCombatLog(prev.combatLog, `Квест принят: ${quest.name}`, 'quest'),
      };
    });
  }, []);

  // Claim quest reward
  const claimQuestReward = useCallback((questId: string) => {
    setGameState(prev => {
      const quest = prev.player.quests.find(q => q.id === questId);
      if (!quest || quest.status !== 'completed') return prev;
      
      let newPlayer = { ...prev.player };
      let newLog = prev.combatLog;
      
      // Give rewards
      if (quest.rewards.exp) {
        newPlayer.baseExp += quest.rewards.exp;
        newLog = addCombatLog(newLog, `+${quest.rewards.exp} опыта`, 'quest');
      }
      if (quest.rewards.jobExp) {
        newPlayer.jobExp += quest.rewards.jobExp;
        newLog = addCombatLog(newLog, `+${quest.rewards.jobExp} Job опыта`, 'quest');
      }
      if (quest.rewards.gold) {
        newPlayer.gold += quest.rewards.gold;
        newLog = addCombatLog(newLog, `+${quest.rewards.gold} золота`, 'quest');
      }
      if (quest.rewards.items) {
        quest.rewards.items.forEach(item => {
          if (newPlayer.inventory.length < 24) {
            newPlayer.inventory.push({
              id: generateId(),
              itemId: item.itemId,
              name: item.name,
              type: 'equipment',
              quantity: item.quantity,
              icon: item.icon,
            });
            newLog = addCombatLog(newLog, `Получено: ${item.name}`, 'quest');
          }
        });
      }
      
      // Mark as claimed
      newPlayer.quests = newPlayer.quests.map(q =>
        q.id === questId ? { ...q, status: 'claimed' as QuestStatus } : q
      );
      
      // Check level up
      const levelUp = checkLevelUp(newPlayer);
      if (levelUp.baseLevelUp || levelUp.jobLevelUp) {
        newPlayer = applyLevelUp(newPlayer);
      }
      
      return { ...prev, player: newPlayer, combatLog: newLog };
    });
  }, []);

  // Create party
  const createNewParty = useCallback(() => {
    setGameState(prev => {
      if (prev.player.party) return prev;
      
      const party = createParty(prev.player);
      
      return {
        ...prev,
        player: { ...prev.player, party },
        combatLog: addCombatLog(prev.combatLog, `Создана группа: ${party.name}`, 'party'),
      };
    });
  }, []);

  // Leave party
  const leaveParty = useCallback(() => {
    setGameState(prev => {
      if (!prev.player.party) return prev;
      
      return {
        ...prev,
        player: { ...prev.player, party: null },
        combatLog: addCombatLog(prev.combatLog, 'Вы покинули группу', 'party'),
      };
    });
  }, []);

  // Sell item
  const sellItem = useCallback((itemId: string) => {
    setGameState(prev => {
      const itemIndex = prev.player.inventory.findIndex(i => i.id === itemId);
      if (itemIndex === -1) return prev;
      
      const item = prev.player.inventory[itemIndex];
      let sellPrice = 5;
      
      if (item.type === 'equipment' && item.equipment) {
        sellPrice = item.equipment.sellPrice;
      } else if (item.type === 'material') {
        sellPrice = 2 * item.quantity;
      }
      
      const newInventory = [...prev.player.inventory];
      newInventory.splice(itemIndex, 1);
      
      return {
        ...prev,
        player: {
          ...prev.player,
          inventory: newInventory,
          gold: prev.player.gold + sellPrice,
        },
        combatLog: addCombatLog(prev.combatLog, `Продано: ${item.name} за ${sellPrice} золота`, 'loot'),
      };
    });
  }, []);

  // Toggle pause
  const togglePause = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  return {
    gameState,
    movePlayer,
    movePlayerTo,
    attackMonster,
    upgradeStat,
    equipItem,
    unequipItem,
    useItem,
    acceptQuest,
    claimQuestReward,
    createNewParty,
    leaveParty,
    sellItem,
    togglePause,
    addItemToInventory,
  };
}
