// Quest Panel Component for Wasteland Realms
'use client';

import React from 'react';
import { Player, Quest, QuestStatus } from '../../lib/game/types';

interface QuestPanelProps {
  player: Player;
  onAcceptQuest: (questId: string) => void;
  onClaimReward: (questId: string) => void;
  onClose: () => void;
}

export default function QuestPanel({ player, onAcceptQuest, onClaimReward, onClose }: QuestPanelProps) {
  const getStatusColor = (status: QuestStatus): string => {
    switch (status) {
      case 'available': return 'text-gray-400';
      case 'active': return 'text-yellow-400';
      case 'completed': return 'text-green-400';
      case 'claimed': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: QuestStatus): string => {
    switch (status) {
      case 'available': return 'Доступен';
      case 'active': return 'В процессе';
      case 'completed': return 'Выполнен';
      case 'claimed': return 'Завершён';
      default: return status;
    }
  };

  const getStatusIcon = (status: QuestStatus): string => {
    switch (status) {
      case 'available': return '📋';
      case 'active': return '🔄';
      case 'completed': return '✅';
      case 'claimed': return '✨';
      default: return '❓';
    }
  };

  const canAccept = (quest: Quest): boolean => {
    return quest.status === 'available' && player.baseLevel >= quest.levelRequirement;
  };

  const availableQuests = player.quests.filter(q => q.status === 'available' || q.status === 'active');
  const completedQuests = player.quests.filter(q => q.status === 'completed');
  const claimedQuests = player.quests.filter(q => q.status === 'claimed');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-amber-600 rounded-lg p-6 w-[500px] max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-amber-400">📜 Квесты</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {/* Completed quests (claimable) */}
          {completedQuests.length > 0 && (
            <div className="space-y-2">
              <div className="text-green-400 text-sm font-medium">✅ Выполненные</div>
              {completedQuests.map(quest => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  statusColor={getStatusColor(quest.status)}
                  statusText={getStatusText(quest.status)}
                  statusIcon={getStatusIcon(quest.status)}
                  showClaimButton
                  onClaim={() => onClaimReward(quest.id)}
                />
              ))}
            </div>
          )}

          {/* Active quests */}
          {availableQuests.filter(q => q.status === 'active').length > 0 && (
            <div className="space-y-2">
              <div className="text-yellow-400 text-sm font-medium">🔄 Активные</div>
              {availableQuests.filter(q => q.status === 'active').map(quest => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  statusColor={getStatusColor(quest.status)}
                  statusText={getStatusText(quest.status)}
                  statusIcon={getStatusIcon(quest.status)}
                />
              ))}
            </div>
          )}

          {/* Available quests */}
          {availableQuests.filter(q => q.status === 'available').length > 0 && (
            <div className="space-y-2">
              <div className="text-gray-400 text-sm font-medium">📋 Доступные</div>
              {availableQuests.filter(q => q.status === 'available').map(quest => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  statusColor={getStatusColor(quest.status)}
                  statusText={getStatusText(quest.status)}
                  statusIcon={getStatusIcon(quest.status)}
                  canAccept={canAccept(quest)}
                  onAccept={() => onAcceptQuest(quest.id)}
                />
              ))}
            </div>
          )}

          {/* Claimed quests */}
          {claimedQuests.length > 0 && (
            <div className="space-y-2">
              <div className="text-blue-400 text-sm font-medium">✨ Завершённые</div>
              {claimedQuests.slice(-3).map(quest => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  statusColor={getStatusColor(quest.status)}
                  statusText={getStatusText(quest.status)}
                  statusIcon={getStatusIcon(quest.status)}
                />
              ))}
            </div>
          )}

          {player.quests.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              Нет доступных квестов
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface QuestCardProps {
  quest: Quest;
  statusColor: string;
  statusText: string;
  statusIcon: string;
  canAccept?: boolean;
  showClaimButton?: boolean;
  onAccept?: () => void;
  onClaim?: () => void;
}

function QuestCard({ quest, statusColor, statusText, statusIcon, canAccept, showClaimButton, onAccept, onClaim }: QuestCardProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span>{statusIcon}</span>
            <span className="font-medium text-white">{quest.name}</span>
          </div>
          <div className={`text-xs ${statusColor} mb-2`}>{statusText}</div>
          <div className="text-sm text-gray-400 mb-2">{quest.description}</div>
          
          {/* Objectives */}
          <div className="space-y-1">
            {quest.objectives.map((obj, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className={obj.current >= obj.required ? 'text-green-400' : 'text-gray-400'}>
                  {obj.current >= obj.required ? '✓' : '○'}
                </span>
                <span className="text-gray-400">{obj.description}</span>
                <span className="text-gray-500">
                  {obj.current}/{obj.required}
                </span>
              </div>
            ))}
          </div>

          {/* Rewards */}
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {quest.rewards.exp && (
              <span className="bg-amber-900/50 text-amber-400 px-2 py-0.5 rounded">
                +{quest.rewards.exp} XP
              </span>
            )}
            {quest.rewards.jobExp && (
              <span className="bg-cyan-900/50 text-cyan-400 px-2 py-0.5 rounded">
                +{quest.rewards.jobExp} Job
              </span>
            )}
            {quest.rewards.gold && (
              <span className="bg-yellow-900/50 text-yellow-400 px-2 py-0.5 rounded">
                +{quest.rewards.gold} 💰
              </span>
            )}
            {quest.rewards.items?.map((item, i) => (
              <span key={i} className="bg-purple-900/50 text-purple-400 px-2 py-0.5 rounded">
                {item.icon} {item.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {canAccept && onAccept && (
        <button
          onClick={onAccept}
          className="mt-3 w-full bg-green-600 hover:bg-green-500 text-white py-1.5 rounded font-medium transition-colors"
        >
          Принять
        </button>
      )}
      {showClaimButton && onClaim && (
        <button
          onClick={onClaim}
          className="mt-3 w-full bg-amber-600 hover:bg-amber-500 text-white py-1.5 rounded font-medium transition-colors"
        >
          Получить награду
        </button>
      )}
      {!canAccept && quest.status === 'available' && (
        <div className="mt-2 text-xs text-red-400">
          Требуется уровень {quest.levelRequirement}
        </div>
      )}
    </div>
  );
}
