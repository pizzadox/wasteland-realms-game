// Party Panel Component for Wasteland Realms
'use client';

import React from 'react';
import { Player, Party } from '../../lib/game/types';

interface PartyPanelProps {
  player: Player;
  onCreateParty: () => void;
  onLeaveParty: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function PartyPanel({ player, onCreateParty, onLeaveParty, isOpen, onClose }: PartyPanelProps) {
  const { party } = player;

  // Don't render if not open
  if (!isOpen) return null;

  // Simulated party members (in a real game, these would come from server)
  const getSimulatedMembers = (party: Party) => {
    const simulatedMembers = [
      { name: 'Рейдер_42', level: 8, job: 'Raider', hp: 120, maxHp: 120 },
      { name: 'Целитель_Анна', level: 6, job: 'Medic', hp: 80, maxHp: 80 },
      { name: 'Технарь_Боб', level: 7, job: 'Technician', hp: 95, maxHp: 95 },
    ];
    
    // Only show simulated members if party has more than 1 member
    return party.members.length < party.maxSize ? simulatedMembers.slice(0, Math.min(2, party.maxSize - party.members.length)) : [];
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-cyan-600 rounded-lg p-6 w-[400px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-cyan-400">👥 Группа</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {party ? (
          <>
            {/* Party Info */}
            <div className="bg-gray-800 rounded-lg p-3 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">{party.name}</span>
                <span className="text-xs text-gray-400">
                  {party.members.length}/{party.maxSize}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="text-green-400">+{Math.floor(party.expBonus * 100)}% XP</span>
                <span>Лут: {party.lootMode === 'free' ? 'Свободный' : party.lootMode === 'round' ? 'По очереди' : 'Лидер'}</span>
              </div>
            </div>

            {/* Party Members */}
            <div className="space-y-2 mb-4">
              {party.members.map(member => (
                <div
                  key={member.id}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg
                    ${member.isLeader ? 'bg-amber-900/30 border border-amber-600/50' : 'bg-gray-800'}
                  `}
                >
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                    <span className="text-lg">
                      {member.job === 'Awakened' ? '🧑' :
                       member.job === 'Stalker' ? '🎯' :
                       member.job === 'Raider' ? '⚔️' :
                       member.job === 'Medic' ? '💊' :
                       member.job === 'Technician' ? '🔧' :
                       member.job === 'Merchant' ? '💰' :
                       member.job === 'Scavenger' ? '🎒' : '🧑'}
                    </span>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{member.name}</span>
                      {member.isLeader && <span className="text-amber-400 text-xs">👑</span>}
                    </div>
                    <div className="text-xs text-gray-400">
                      Lv.{member.level} {member.job}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="w-20 h-2 bg-gray-700 rounded overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${(member.hp / member.maxHp) * 100}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {member.hp}/{member.maxHp}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Invite Simulated Players */}
            <div className="mb-4">
              <div className="text-xs text-gray-400 mb-2">Игроки поблизости:</div>
              <div className="space-y-1">
                {getSimulatedMembers(party).map((player, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-800/50 rounded p-2">
                    <div className="flex items-center gap-2">
                      <span>👤</span>
                      <span className="text-sm text-white">{player.name}</span>
                      <span className="text-xs text-gray-400">Lv.{player.level}</span>
                    </div>
                    <button className="text-xs bg-cyan-600 hover:bg-cyan-500 px-2 py-1 rounded text-white">
                      Пригласить
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Party Actions */}
            <div className="flex gap-2">
              {party.leaderId === player.id && (
                <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded transition-colors">
                  ⚙️ Настройки
                </button>
              )}
              <button
                onClick={onLeaveParty}
                className="flex-1 bg-red-600/50 hover:bg-red-600 text-white py-2 rounded transition-colors"
              >
                Покинуть группу
              </button>
            </div>
          </>
        ) : (
          <>
            {/* No Party */}
            <div className="text-center py-8">
              <div className="text-4xl mb-4">👥</div>
              <div className="text-gray-400 mb-4">Вы не в группе</div>
              <div className="text-sm text-gray-500 mb-6">
                Создайте группу, чтобы получить бонус к опыту и сражаться вместе с другими игроками
              </div>
              
              <button
                onClick={onCreateParty}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Создать группу
              </button>
            </div>

            {/* Benefits */}
            <div className="mt-6 pt-4 border-t border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Преимущества группы:</div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-green-400">
                  <span>✓</span>
                  <span>+10-50% бонус к опыту (зависит от размера группы)</span>
                </div>
                <div className="flex items-center gap-2 text-green-400">
                  <span>✓</span>
                  <span>Разделение лута между участниками</span>
                </div>
                <div className="flex items-center gap-2 text-green-400">
                  <span>✓</span>
                  <span>Более эффективное убийство боссов</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
