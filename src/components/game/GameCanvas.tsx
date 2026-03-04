// Game Canvas Component for Wasteland Realms
'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, TILE_SIZE, MONSTER_TEMPLATES } from '../../lib/game/types';
import { getTileColor } from '../../lib/game/engine';

interface GameCanvasProps {
  gameState: GameState;
  onCanvasClick: (x: number, y: number) => void;
}

export default function GameCanvas({ gameState, onCanvasClick }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { player, monsters, map, targetMonster } = gameState;
    
    // Camera position (center on player)
    const cameraX = Math.max(0, Math.min(
      player.position.x - canvas.width / 2,
      map.width * TILE_SIZE - canvas.width
    ));
    const cameraY = Math.max(0, Math.min(
      player.position.y - canvas.height / 2,
      map.height * TILE_SIZE - canvas.height
    ));
    
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw tiles
    const startTileX = Math.floor(cameraX / TILE_SIZE);
    const startTileY = Math.floor(cameraY / TILE_SIZE);
    const endTileX = Math.min(map.width, startTileX + Math.ceil(canvas.width / TILE_SIZE) + 2);
    const endTileY = Math.min(map.height, startTileY + Math.ceil(canvas.height / TILE_SIZE) + 2);
    
    for (let y = startTileY; y < endTileY; y++) {
      for (let x = startTileX; x < endTileX; x++) {
        if (y < 0 || y >= map.height || x < 0 || x >= map.width) continue;
        
        const tile = map.tiles[y][x];
        const screenX = x * TILE_SIZE - cameraX;
        const screenY = y * TILE_SIZE - cameraY;
        
        ctx.fillStyle = getTileColor(tile.type);
        ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        
        // Add tile details
        if (tile.type === 'ruins') {
          ctx.fillStyle = '#2A2A2A';
          ctx.fillRect(screenX + 5, screenY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
          ctx.fillStyle = '#4A4A4A';
          ctx.fillRect(screenX + 10, screenY + 10, TILE_SIZE - 20, TILE_SIZE - 20);
        } else if (tile.type === 'water') {
          ctx.fillStyle = '#3A5A7A';
          ctx.beginPath();
          ctx.arc(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (tile.type === 'rock') {
          ctx.fillStyle = '#8B8B8B';
          ctx.beginPath();
          ctx.arc(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 15, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Grid lines (subtle)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
      }
    }
    
    // Draw monsters
    monsters.forEach(monster => {
      const screenX = monster.position.x - cameraX;
      const screenY = monster.position.y - cameraY;
      
      // Check if boss
      const isBoss = monster.monsterType === 'boss';
      const baseSize = MONSTER_TEMPLATES[monster.monsterType].size;
      const monsterSize = baseSize + (isBoss ? monster.level * 3 : monster.level);
      
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(screenX, screenY + 8, monsterSize + 5, monsterSize / 3, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Monster body
      const gradient = ctx.createRadialGradient(
        screenX - 5, screenY - 5, 0,
        screenX, screenY, monsterSize + 10
      );
      gradient.addColorStop(0, lightenColor(MONSTER_TEMPLATES[monster.monsterType].color, 30));
      gradient.addColorStop(1, MONSTER_TEMPLATES[monster.monsterType].color);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(screenX, screenY, monsterSize / 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Boss glow
      if (isBoss) {
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(screenX, screenY, monsterSize / 2 + 5, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(screenX, screenY, monsterSize / 2 + 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Monster eyes
      ctx.fillStyle = isBoss ? '#FFFF00' : '#FF0000';
      ctx.beginPath();
      ctx.arc(screenX - 5, screenY - 3, isBoss ? 4 : 3, 0, Math.PI * 2);
      ctx.arc(screenX + 5, screenY - 3, isBoss ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Target indicator
      if (targetMonster?.id === monster.id) {
        ctx.strokeStyle = '#FF4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screenX, screenY, monsterSize / 2 + 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // HP bar
      const hpBarWidth = isBoss ? 60 : 40;
      const hpBarHeight = isBoss ? 6 : 4;
      const hpPercent = monster.hp / monster.maxHp;
      
      ctx.fillStyle = '#333';
      ctx.fillRect(screenX - hpBarWidth / 2, screenY - 35, hpBarWidth, hpBarHeight);
      
      ctx.fillStyle = hpPercent > 0.5 ? '#4CAF50' : hpPercent > 0.25 ? '#FFC107' : '#F44336';
      ctx.fillRect(screenX - hpBarWidth / 2, screenY - 35, hpBarWidth * hpPercent, hpBarHeight);
      
      // Monster name
      ctx.fillStyle = isBoss ? '#FF6B6B' : '#FFF';
      ctx.font = isBoss ? 'bold 12px Arial' : '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${monster.name} Lv.${monster.level}`, screenX, screenY - 42);
    });
    
    // Draw NPCs
    map.npcs?.forEach(npc => {
      const screenX = npc.position.x - cameraX;
      const screenY = npc.position.y - cameraY;
      
      // NPC shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(screenX, screenY + 10, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // NPC body
      const npcGradient = ctx.createRadialGradient(
        screenX - 3, screenY - 3, 0,
        screenX, screenY, 20
      );
      npcGradient.addColorStop(0, '#FFD700');
      npcGradient.addColorStop(1, '#B8860B');
      
      ctx.fillStyle = npcGradient;
      ctx.beginPath();
      ctx.arc(screenX, screenY, 15, 0, Math.PI * 2);
      ctx.fill();
      
      // NPC outline
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // NPC icon based on type
      ctx.fillStyle = '#FFF';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(npc.type === 'quest' ? '❗' : npc.type === 'merchant' ? '💰' : '📦', screenX, screenY + 4);
      
      // NPC name
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 10px Arial';
      ctx.fillText(npc.name, screenX, screenY - 22);
    });
    
    // Draw player
    const playerScreenX = player.position.x - cameraX;
    const playerScreenY = player.position.y - cameraY;
    
    // Player shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(playerScreenX, playerScreenY + 8, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Player body
    const playerGradient = ctx.createRadialGradient(
      playerScreenX - 5, playerScreenY - 5, 0,
      playerScreenX, playerScreenY, 25
    );
    playerGradient.addColorStop(0, '#88FFAA');
    playerGradient.addColorStop(1, '#00AA55');
    
    ctx.fillStyle = playerGradient;
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, 18, 0, Math.PI * 2);
    ctx.fill();
    
    // Player outline
    ctx.strokeStyle = '#00FF88';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Player face
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(playerScreenX - 5, playerScreenY - 3, 3, 0, Math.PI * 2);
    ctx.arc(playerScreenX + 5, playerScreenY - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Player name
    ctx.fillStyle = '#00FF88';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(player.name, playerScreenX, playerScreenY - 25);
    ctx.fillStyle = '#AAA';
    ctx.font = '10px Arial';
    ctx.fillText(`Lv.${player.baseLevel}`, playerScreenX, playerScreenY - 38);
    
    // Attack range indicator (when targeting)
    if (targetMonster) {
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(playerScreenX, playerScreenY, player.attackRange, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
  }, [gameState]);

  // Animation loop
  useEffect(() => {
    const animate = () => {
      render();
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [render]);

  // Handle click
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // Convert to world coordinates
    const cameraX = Math.max(0, Math.min(
      gameState.player.position.x - canvas.width / 2,
      gameState.map.width * TILE_SIZE - canvas.width
    ));
    const cameraY = Math.max(0, Math.min(
      gameState.player.position.y - canvas.height / 2,
      gameState.map.height * TILE_SIZE - canvas.height
    ));
    
    const worldX = clickX + cameraX;
    const worldY = clickY + cameraY;
    
    onCanvasClick(worldX, worldY);
  };

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={500}
      onClick={handleClick}
      className="rounded-lg border-2 border-gray-700 bg-gray-900 cursor-crosshair"
    />
  );
}

// Helper function to lighten colors
function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}
