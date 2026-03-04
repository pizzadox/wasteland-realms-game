// Inventory Component for Wasteland Realms - Extended Version
'use client';

import React, { useState } from 'react';
import { InventoryItem, Player, RARITY_COLORS, RARITY_NAMES } from '../../lib/game/types';

interface InventoryProps {
  player: Player;
  onUseItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  onSellItem: (itemId: string) => void;
}

export default function Inventory({ player, onUseItem, onEquipItem, onSellItem }: InventoryProps) {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextPosition, setContextPosition] = useState({ x: 0, y: 0 });

  const handleRightClick = (e: React.MouseEvent, item: InventoryItem) => {
    e.preventDefault();
    setSelectedItem(item);
    setContextPosition({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  const handleLeftClick = (item: InventoryItem) => {
    if (item.type === 'equipment') {
      onEquipItem(item.id);
    } else if (item.type === 'consumable') {
      onUseItem(item.id);
    }
  };

  const getActionText = (item: InventoryItem): string => {
    if (item.type === 'equipment') return 'Экипировать';
    if (item.type === 'consumable') return 'Использовать';
    return 'Выбрать';
  };

  return (
    <div className="bg-gray-900/90 border border-gray-700 rounded-lg p-3 w-[320px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-400">🎒 Инвентарь</span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-yellow-400 font-bold">
            💰 {player.gold}
          </span>
          <span className="text-xs text-gray-500">
            {player.inventory.length}/24
          </span>
        </div>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-6 gap-1">
        {Array.from({ length: 24 }).map((_, index) => {
          const item = player.inventory[index];
          
          return (
            <div
              key={index}
              className={`
                w-10 h-10 rounded border flex items-center justify-center text-lg relative
                ${item 
                  ? 'bg-gray-800 border-gray-600 cursor-pointer hover:border-amber-500 hover:bg-gray-700' 
                  : 'bg-gray-900/50 border-gray-800'
                }
                ${item?.type === 'equipment' && item.equipment 
                  ? `ring-1 ring-opacity-50` 
                  : ''
                }
              `}
              style={{
                ringColor: item?.equipment ? RARITY_COLORS[item.equipment.rarity] : undefined,
              }}
              onClick={() => item && handleLeftClick(item)}
              onContextMenu={(e) => item && handleRightClick(e, item)}
              title={item ? `${item.name}${item.equipment ? ` [${RARITY_NAMES[item.equipment.rarity]}]` : ''}` : 'Пусто'}
            >
              {item && (
                <>
                  <span>{item.icon}</span>
                  {item.quantity > 1 && item.type !== 'equipment' && (
                    <span className="absolute -bottom-0.5 -right-0.5 text-[9px] bg-gray-900 text-white px-1 rounded">
                      {item.quantity}
                    </span>
                  )}
                  {item.equipment && (
                    <span 
                      className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full"
                      style={{ backgroundColor: RARITY_COLORS[item.equipment.rarity] }}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Item Info */}
      {selectedItem && (
        <div className="mt-2 p-2 bg-gray-800 rounded border border-gray-700">
          <div className="flex items-center justify-between">
            <div 
              className="font-medium text-sm"
              style={{ 
                color: selectedItem.equipment 
                  ? RARITY_COLORS[selectedItem.equipment.rarity] 
                  : '#fff'
              }}
            >
              {selectedItem.icon} {selectedItem.name}
            </div>
            {selectedItem.type !== 'equipment' && selectedItem.quantity > 1 && (
              <span className="text-xs text-gray-400">x{selectedItem.quantity}</span>
            )}
          </div>
          
          {selectedItem.equipment && (
            <div className="mt-1 space-y-0.5 text-xs text-green-400">
              {Object.entries(selectedItem.equipment.stats).map(([key, value]) => 
                value && value > 0 ? (
                  <div key={key}>+{value} {key.toUpperCase()}</div>
                ) : null
              )}
              <div className="text-gray-500">
                Требуемый уровень: {selectedItem.equipment.levelRequirement}
              </div>
            </div>
          )}
          
          <div className="flex gap-1 mt-2">
            <button
              onClick={() => {
                handleLeftClick(selectedItem);
                setShowContextMenu(false);
              }}
              className="flex-1 text-xs bg-amber-600 hover:bg-amber-500 text-white py-1 rounded"
            >
              {getActionText(selectedItem)}
            </button>
            <button
              onClick={() => {
                onSellItem(selectedItem.id);
                setSelectedItem(null);
                setShowContextMenu(false);
              }}
              className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded"
            >
              💰
            </button>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {showContextMenu && selectedItem && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowContextMenu(false)}
          />
          <div
            className="fixed bg-gray-900 border border-gray-700 rounded-lg py-1 z-50 min-w-[120px]"
            style={{ left: contextPosition.x, top: contextPosition.y }}
          >
            <button
              onClick={() => {
                handleLeftClick(selectedItem);
                setShowContextMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-white hover:bg-gray-800"
            >
              {getActionText(selectedItem)}
            </button>
            <button
              onClick={() => {
                onSellItem(selectedItem.id);
                setShowContextMenu(false);
                setSelectedItem(null);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-yellow-400 hover:bg-gray-800"
            >
              Продать
            </button>
          </div>
        </>
      )}
    </div>
  );
}
