// Combat Log Component for Wasteland Realms
'use client';

import React, { useRef, useEffect } from 'react';
import { CombatLogEntry } from '../../lib/game/types';

interface CombatLogProps {
  entries: CombatLogEntry[];
}

export default function CombatLog({ entries }: CombatLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const getEntryStyle = (type: CombatLogEntry['type']): string => {
    switch (type) {
      case 'damage': return 'text-red-400';
      case 'heal': return 'text-green-400';
      case 'loot': return 'text-yellow-400';
      case 'levelup': return 'text-purple-400 font-bold';
      case 'info': return 'text-gray-400';
      default: return 'text-gray-300';
    }
  };

  const getIcon = (type: CombatLogEntry['type']): string => {
    switch (type) {
      case 'damage': return '⚔️';
      case 'heal': return '💚';
      case 'loot': return '💰';
      case 'levelup': return '⬆️';
      case 'info': return 'ℹ️';
      default: return '•';
    }
  };

  return (
    <div className="bg-gray-900/80 border border-gray-700 rounded-lg p-2 w-full h-28">
      <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
        <span>📜</span> Журнал событий
      </div>
      <div
        ref={scrollRef}
        className="h-20 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
      >
        {entries.length === 0 ? (
          <div className="text-gray-600 text-xs italic">Нет записей...</div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className={`text-xs py-0.5 ${getEntryStyle(entry.type)}`}
            >
              <span className="mr-1">{getIcon(entry.type)}</span>
              {entry.message}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
