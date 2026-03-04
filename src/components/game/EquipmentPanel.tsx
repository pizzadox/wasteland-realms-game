// Equipment Panel Component for Wasteland Realms
'use client';

import React from 'react';
import { Player, EquipmentSlot, Equipment, EQUIPMENT_SLOT_NAMES, RARITY_COLORS, RARITY_NAMES } from '../../lib/game/types';

interface EquipmentPanelProps {
  player: Player;
  onUnequip: (slot: EquipmentSlot) => void;
  onClose: () => void;
}

export default function EquipmentPanel({ player, onUnequip, onClose }: EquipmentPanelProps) {
  const slots: EquipmentSlot[] = ['weapon', 'armor', 'helmet', 'accessory', 'boots', 'gloves'];
  
  const getSlotIcon = (slot: EquipmentSlot): string => {
    switch (slot) {
      case 'weapon': return '⚔️';
      case 'armor': return '🛡️';
      case 'helmet': return '⛑️';
      case 'accessory': return '💍';
      case 'boots': return '👢';
      case 'gloves': return '🧤';
      default: return '📦';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-amber-600 rounded-lg p-6 w-[400px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-amber-400">⚔️ Экипировка</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Character Preview */}
        <div className="flex justify-center mb-4">
          <div className="relative w-24 h-32 bg-gray-800 rounded-lg border border-gray-700 flex items-center justify-center">
            <div className="text-4xl">🧍</div>
            <div className="absolute -top-1 -right-1 text-lg">
              {player.equipment.helmet ? '⛑️' : ''}
            </div>
            <div className="absolute top-1/2 -left-4 text-lg">
              {player.equipment.weapon ? '⚔️' : ''}
            </div>
            <div className="absolute top-1/2 -right-4 text-lg">
              {player.equipment.accessory ? '💍' : ''}
            </div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-lg">
              {player.equipment.boots ? '👢' : ''}
            </div>
          </div>
        </div>

        {/* Equipment Slots */}
        <div className="space-y-2">
          {slots.map(slot => {
            const equipment = player.equipment[slot];
            
            return (
              <div
                key={slot}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer
                  ${equipment 
                    ? 'bg-gray-800 border-gray-600 hover:border-amber-500' 
                    : 'bg-gray-900/50 border-gray-800'
                  }
                `}
                onClick={() => equipment && onUnequip(slot)}
                title={equipment ? 'Нажмите чтобы снять' : 'Пустой слот'}
              >
                <div className="w-12 h-12 rounded bg-gray-700 flex items-center justify-center text-2xl">
                  {equipment ? equipment.icon : getSlotIcon(slot)}
                </div>
                
                <div className="flex-1">
                  <div className="text-gray-400 text-xs">{EQUIPMENT_SLOT_NAMES[slot]}</div>
                  {equipment ? (
                    <>
                      <div 
                        className="font-medium"
                        style={{ color: RARITY_COLORS[equipment.rarity] }}
                      >
                        {equipment.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {RARITY_NAMES[equipment.rarity]} • Треб. ур. {equipment.levelRequirement}
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-600 text-sm">Пусто</div>
                  )}
                </div>
                
                {equipment && (
                  <div className="text-xs text-green-400">
                    {Object.entries(equipment.stats).map(([key, value]) => 
                      value && value > 0 ? (
                        <div key={key}>+{value} {key.toUpperCase()}</div>
                      ) : null
                    ).slice(0, 3)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Stats Summary */}
        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="text-sm text-gray-400 mb-2">Бонусы от экипировки:</div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {Object.entries(
              Object.values(player.equipment).reduce((acc, equip) => {
                if (!equip) return acc;
                Object.entries(equip.stats).forEach(([key, value]) => {
                  if (value && value > 0) {
                    acc[key] = (acc[key] || 0) + value;
                  }
                });
                return acc;
              }, {} as Record<string, number>)
            ).map(([key, value]) => (
              <div key={key} className="bg-gray-800 rounded px-2 py-1">
                <span className="text-gray-400">{key}:</span>
                <span className="text-green-400 ml-1">+{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
