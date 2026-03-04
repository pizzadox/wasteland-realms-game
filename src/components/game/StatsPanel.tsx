// Stats Panel Component for Wasteland Realms
'use client';

import React from 'react';
import { Player } from '../../lib/game/types';

interface StatsPanelProps {
  player: Player;
  onUpgradeStat: (stat: keyof Player['stats']) => void;
  isOpen: boolean;
  onClose: () => void;
}

const STAT_INFO: Record<keyof Player['stats'], { name: string; icon: string; description: string }> = {
  STR: { name: 'Сила', icon: '💪', description: 'Физический урон, переносимый вес' },
  AGI: { name: 'Ловкость', icon: '🏃', description: 'Скорость атаки, уклонение' },
  INT: { name: 'Интеллект', icon: '🧠', description: 'Магический урон, мана' },
  VIT: { name: 'Живучесть', icon: '❤️', description: 'Здоровье, защита' },
  LUK: { name: 'Удача', icon: '🍀', description: 'Критический удар, дроп' },
  DEX: { name: 'Проворство', icon: '🎯', description: 'Точность, дальний бой' },
};

export default function StatsPanel({ player, onUpgradeStat, isOpen, onClose }: StatsPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-amber-600 rounded-lg p-6 w-96 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-amber-400">Характеристики</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>
        
        <div className="mb-4 text-center">
          <div className="text-gray-300 text-sm mb-1">
            <span className="text-amber-400">{player.name}</span>
          </div>
          <div className="text-gray-400 text-xs">
            Base Lv. {player.baseLevel} | Job Lv. {player.jobLevel}
          </div>
          <div className="mt-2 text-green-400 text-sm">
            Очков для распределения: <span className="font-bold text-lg">{player.statPoints}</span>
          </div>
        </div>

        <div className="space-y-2">
          {(Object.keys(player.stats) as Array<keyof Player['stats']>).map((stat) => (
            <div
              key={stat}
              className="flex items-center justify-between bg-gray-800 rounded p-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{STAT_INFO[stat].icon}</span>
                <div>
                  <div className="text-white font-medium">{STAT_INFO[stat].name}</div>
                  <div className="text-gray-500 text-xs">{STAT_INFO[stat].description}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-amber-400 font-bold text-xl min-w-[30px] text-right">
                  {player.stats[stat]}
                </span>
                {player.statPoints > 0 && (
                  <button
                    onClick={() => onUpgradeStat(stat)}
                    className="bg-green-600 hover:bg-green-500 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold transition-colors"
                  >
                    +
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-gray-800 rounded p-2">
              <span className="text-gray-400">HP:</span>
              <span className="text-green-400 ml-2">{player.maxHp}</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-gray-400">SP:</span>
              <span className="text-blue-400 ml-2">{player.maxSp}</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-gray-400">Скорость:</span>
              <span className="text-amber-400 ml-2">{player.moveSpeed.toFixed(1)}</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-gray-400">Дальность:</span>
              <span className="text-amber-400 ml-2">{player.attackRange}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
