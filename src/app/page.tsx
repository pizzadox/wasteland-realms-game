// Main Game Page for Wasteland Realms - Extended Version
'use client';

import React, { useEffect, useState } from 'react';
import GameCanvas from '../components/game/GameCanvas';
import GameUI from '../components/game/GameUI';
import { useGameState } from '../lib/game/useGame';
import { TILE_SIZE } from '../lib/game/types';

export default function GamePage() {
  const [gameStarted, setGameStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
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
  } = useGameState();

  const [attackCooldown, setAttackCooldown] = useState(false);

  const handleStartGame = () => {
    setIsLoading(true);
    setTimeout(() => {
      setGameStarted(true);
      setIsLoading(false);
    }, 500);
  };

  // Keyboard controls
  useEffect(() => {
    if (!gameStarted) return;

    const keysPressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.add(e.key.toLowerCase());
      
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.delete(e.key.toLowerCase());
    };

    // Movement loop
    const moveLoop = () => {
      let dx = 0;
      let dy = 0;

      if (keysPressed.has('w') || keysPressed.has('arrowup')) dy -= 1;
      if (keysPressed.has('s') || keysPressed.has('arrowdown')) dy += 1;
      if (keysPressed.has('a') || keysPressed.has('arrowleft')) dx -= 1;
      if (keysPressed.has('d') || keysPressed.has('arrowright')) dx += 1;

      if (dx !== 0 || dy !== 0) {
        movePlayer(dx, dy);
      }

      // Auto attack if targeting
      if (gameState.targetMonster && !attackCooldown) {
        const dist = Math.sqrt(
          Math.pow(gameState.targetMonster.position.x - gameState.player.position.x, 2) +
          Math.pow(gameState.targetMonster.position.y - gameState.player.position.y, 2)
        );
        
        if (dist <= gameState.player.attackRange + 20) {
          attackMonster(gameState.targetMonster.id);
          setAttackCooldown(true);
          setTimeout(() => setAttackCooldown(false), 800 / gameState.player.attackSpeed);
        }
      }

      requestAnimationFrame(moveLoop);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    const animationId = requestAnimationFrame(moveLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationId);
    };
  }, [movePlayer, attackMonster, gameState.targetMonster, gameState.player, attackCooldown, gameStarted]);

  // Handle canvas click
  const handleCanvasClick = (worldX: number, worldY: number) => {
    // Check if clicking on a monster
    const clickedMonster = gameState.monsters.find(m => {
      const dist = Math.sqrt(
        Math.pow(m.position.x - worldX, 2) +
        Math.pow(m.position.y - worldY, 2)
      );
      return dist < 40;
    });

    if (clickedMonster) {
      const dist = Math.sqrt(
        Math.pow(clickedMonster.position.x - gameState.player.position.x, 2) +
        Math.pow(clickedMonster.position.y - gameState.player.position.y, 2)
      );
      
      if (dist <= gameState.player.attackRange + 20) {
        attackMonster(clickedMonster.id);
        setAttackCooldown(true);
        setTimeout(() => setAttackCooldown(false), 800 / gameState.player.attackSpeed);
      } else {
        movePlayerTo(worldX, worldY);
      }
    } else {
      movePlayerTo(worldX, worldY);
    }
  };

  // Start Screen
  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl"></div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 text-center">
          {/* Logo */}
          <div className="mb-8">
            <div className="text-6xl mb-4">☢️</div>
            <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 mb-2 tracking-wider">
              WASTELAND
            </h1>
            <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500 tracking-widest">
              REALMS
            </h2>
          </div>

          {/* Subtitle */}
          <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
            Браузерная MMORPG в жанре постапокалипсиса
          </p>

          {/* Features */}
          <div className="flex flex-wrap justify-center gap-4 mb-10 text-sm text-gray-500">
            <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full">
              <span>⚔️</span>
              <span>Сражения</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full">
              <span>🎒</span>
              <span>Экипировка</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full">
              <span>📜</span>
              <span>Квесты</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full">
              <span>👥</span>
              <span>Группы</span>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartGame}
            disabled={isLoading}
            className={`
              relative px-12 py-4 text-xl font-bold rounded-lg
              bg-gradient-to-r from-amber-500 via-orange-500 to-red-500
              text-white shadow-lg shadow-orange-500/30
              transform transition-all duration-300
              hover:scale-105 hover:shadow-xl hover:shadow-orange-500/40
              active:scale-95
              ${isLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {isLoading ? (
              <span className="flex items-center gap-3">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Загрузка...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <span>🎮</span>
                НАЧАТЬ ИГРУ
              </span>
            )}
          </button>

          {/* Controls Hint */}
          <div className="mt-8 text-gray-600 text-sm">
            <p>Управление: <span className="text-amber-500">WASD</span> — движение, <span className="text-amber-500">Мышь</span> — атака</p>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-4 text-gray-600 text-xs">
          <p>Inspired by Ragnarok Online & Fallout</p>
        </div>
      </div>
    );
  }

  // Game Screen
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      {/* Game Title */}
      <div className="mb-4 text-center">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-500">
          WASTELAND REALMS
        </h1>
      </div>

      {/* Game Container */}
      <div className="relative">
        <GameCanvas
          gameState={gameState}
          onCanvasClick={handleCanvasClick}
        />
        
        <GameUI
          player={gameState.player}
          combatLog={gameState.combatLog}
          onUpgradeStat={upgradeStat}
          onUseItem={useItem}
          onEquipItem={equipItem}
          onUnequipItem={unequipItem}
          onSellItem={sellItem}
          onAcceptQuest={acceptQuest}
          onClaimQuestReward={claimQuestReward}
          onCreateParty={createNewParty}
          onLeaveParty={leaveParty}
        />
      </div>

      {/* Controls Info */}
      <div className="mt-4 text-center">
        <div className="bg-gray-900/50 border border-gray-800 rounded-lg px-6 py-3">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-400">
            <div>
              <span className="text-amber-400 font-mono">WASD</span>
              <span className="ml-2">Движение</span>
            </div>
            <div>
              <span className="text-amber-400 font-mono">Клик</span>
              <span className="ml-2">Атака / Перемещение</span>
            </div>
            <div>
              <span className="text-amber-400 font-mono">ПКМ</span>
              <span className="ml-2">Меню предмета</span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-amber-700"></div>
          <span>Радокрыса</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-gray-500"></div>
          <span>Мусорщик</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-600"></div>
          <span>Мутант</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-gray-400"></div>
          <span>Дрон</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-800"></div>
          <span>Босс</span>
        </div>
      </div>
    </div>
  );
}
