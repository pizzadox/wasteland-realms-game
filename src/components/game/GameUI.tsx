// Game UI Component for Wasteland Realms - Extended Version
'use client';

import React, { useState } from 'react';
import { Player, CombatLogEntry, EquipmentSlot, RARITY_COLORS, RARITY_NAMES } from '../../lib/game/types';
import StatsPanel from './StatsPanel';
import CombatLog from './CombatLog';
import Inventory from './Inventory';
import EquipmentPanel from './EquipmentPanel';
import QuestPanel from './QuestPanel';
import PartyPanel from './PartyPanel';

interface GameUIProps {
  player: Player;
  combatLog: CombatLogEntry[];
  onUpgradeStat: (stat: keyof Player['stats']) => void;
  onUseItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  onUnequipItem: (slot: EquipmentSlot) => void;
  onSellItem: (itemId: string) => void;
  onAcceptQuest: (questId: string) => void;
  onClaimQuestReward: (questId: string) => void;
  onCreateParty: () => void;
  onLeaveParty: () => void;
}

export default function GameUI({
  player,
  combatLog,
  onUpgradeStat,
  onUseItem,
  onEquipItem,
  onUnequipItem,
  onSellItem,
  onAcceptQuest,
  onClaimQuestReward,
  onCreateParty,
  onLeaveParty,
}: GameUIProps) {
  const [showStats, setShowStats] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showParty, setShowParty] = useState(false);

  const hpPercent = (player.hp / player.maxHp) * 100;
  const spPercent = (player.sp / player.maxSp) * 100;
  const baseExpPercent = (player.baseExp / player.baseExpToNext) * 100;
  const jobExpPercent = (player.jobExp / player.jobExpToNext) * 100;

  // Count active quests
  const activeQuests = player.quests.filter(q => q.status === 'active').length;
  const completedQuests = player.quests.filter(q => q.status === 'completed').length;

  return (
    <>
      {/* Top Left: Player Status */}
      <div className="absolute top-4 left-4 z-40">
        <div className="bg-gray-900/90 border border-gray-700 rounded-lg p-3 min-w-[220px]">
          {/* Player Name & Level */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-green-400 font-bold">{player.name}</span>
              {player.party && (
                <span className="text-xs bg-cyan-900 text-cyan-400 px-1.5 py-0.5 rounded">
                  👥
                </span>
              )}
            </div>
            <span className="text-gray-400 text-sm">Lv.{player.baseLevel}</span>
          </div>

          {/* HP Bar */}
          <div className="mb-1">
            <div className="flex justify-between text-xs mb-0.5">
              <span className="text-red-400">HP</span>
              <span className="text-gray-400">{player.hp}/{player.maxHp}</span>
            </div>
            <div className="h-4 bg-gray-800 rounded overflow-hidden border border-gray-700">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${hpPercent}%`,
                  background: hpPercent > 50 ? 'linear-gradient(90deg, #ef4444, #dc2626)' : 
                             hpPercent > 25 ? 'linear-gradient(90deg, #f59e0b, #d97706)' : 
                             'linear-gradient(90deg, #dc2626, #991b1b)',
                }}
              />
            </div>
          </div>

          {/* SP Bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs mb-0.5">
              <span className="text-blue-400">SP</span>
              <span className="text-gray-400">{player.sp}/{player.maxSp}</span>
            </div>
            <div className="h-3 bg-gray-800 rounded overflow-hidden border border-gray-700">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${spPercent}%` }}
              />
            </div>
          </div>

          {/* Experience Bars */}
          <div className="space-y-1 pt-1 border-t border-gray-700">
            <div>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-amber-400">Base XP</span>
                <span className="text-gray-500">{player.baseExp}/{player.baseExpToNext}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${baseExpPercent}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-cyan-400">Job XP</span>
                <span className="text-gray-500">{player.jobExp}/{player.jobExpToNext}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded overflow-hidden">
                <div
                  className="h-full bg-cyan-500 transition-all duration-300"
                  style={{ width: `${jobExpPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-1 mt-2 pt-2 border-t border-gray-700">
            {player.statPoints > 0 && (
              <button
                onClick={() => setShowStats(true)}
                className="flex-1 text-xs bg-green-900/50 border border-green-600 text-green-400 py-1 rounded hover:bg-green-800/50 animate-pulse"
              >
                +{player.statPoints} статы
              </button>
            )}
            {completedQuests > 0 && (
              <button
                onClick={() => setShowQuests(true)}
                className="flex-1 text-xs bg-amber-900/50 border border-amber-600 text-amber-400 py-1 rounded hover:bg-amber-800/50"
              >
                🎯 {completedQuests} квест
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Left: Combat Log */}
      <div className="absolute bottom-4 left-4 z-40 w-80">
        <CombatLog entries={combatLog} />
      </div>

      {/* Bottom Center: Inventory */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40">
        <Inventory
          player={player}
          gold={player.gold}
          onUseItem={onUseItem}
          onEquipItem={onEquipItem}
          onSellItem={onSellItem}
        />
      </div>

      {/* Top Right: Control Buttons */}
      <div className="absolute top-4 right-4 z-40 flex flex-col gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setShowStats(true)}
            className="bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
            title="Характеристики"
          >
            <span>📊</span>
            <span className="text-sm">Статы</span>
          </button>
          
          <button
            onClick={() => setShowEquipment(true)}
            className="bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
            title="Экипировка"
          >
            <span>⚔️</span>
            <span className="text-sm">Снаряжение</span>
          </button>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setShowQuests(true)}
            className="bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 relative"
            title="Квесты"
          >
            <span>📜</span>
            <span className="text-sm">Квесты</span>
            {activeQuests > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 text-black text-xs rounded-full flex items-center justify-center font-bold">
                {activeQuests}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setShowParty(true)}
            className={`border text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
              player.party 
                ? 'bg-cyan-800 hover:bg-cyan-700 border-cyan-600' 
                : 'bg-gray-800 hover:bg-gray-700 border-gray-600'
            }`}
            title="Группа"
          >
            <span>👥</span>
            <span className="text-sm">Пати</span>
            {player.party && (
              <span className="text-xs text-cyan-300">
                {player.party.members.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mini Equipment Display */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-gray-900/80 border border-gray-700 rounded-lg px-3 py-2 flex items-center gap-3">
          {Object.entries(player.equipment).slice(0, 4).map(([slot, equip]) => (
            <div
              key={slot}
              className={`w-8 h-8 rounded flex items-center justify-center ${
                equip ? 'bg-gray-800' : 'bg-gray-900/50'
              }`}
              style={{
                borderBottom: equip ? `2px solid ${RARITY_COLORS[equip.rarity]}` : undefined
              }}
              title={equip ? `${equip.name} [${RARITY_NAMES[equip.rarity]}]` : slot}
            >
              {equip ? equip.icon : '·'}
            </div>
          ))}
        </div>
      </div>

      {/* Modal Panels */}
      <StatsPanel
        player={player}
        onUpgradeStat={onUpgradeStat}
        isOpen={showStats}
        onClose={() => setShowStats(false)}
      />
      
      <EquipmentPanel
        player={player}
        onUnequip={onUnequipItem}
        isOpen={showEquipment}
        onClose={() => setShowEquipment(false)}
      />
      
      <QuestPanel
        player={player}
        onAcceptQuest={onAcceptQuest}
        onClaimReward={onClaimQuestReward}
        isOpen={showQuests}
        onClose={() => setShowQuests(false)}
      />
      
      <PartyPanel
        player={player}
        onCreateParty={onCreateParty}
        onLeaveParty={onLeaveParty}
        isOpen={showParty}
        onClose={() => setShowParty(false)}
      />
    </>
  );
}
