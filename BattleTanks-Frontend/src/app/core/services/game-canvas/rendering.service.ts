import { Injectable } from '@angular/core';
import { Player, PlayerDirection } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class RenderingService {
  clearCanvas(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  drawBackground(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    ctx.fillStyle = '#2f7e2f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  drawObstacles(ctx: CanvasRenderingContext2D, obstacles: { x: number; y: number; width: number; height: number }[]): void {
    console.log('Drawing obstacles:', obstacles);
    ctx.fillStyle = '#d3cdc9ff';
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        ctx.fillStyle = '#b5aea9';
        ctx.fillRect(obs.x, obs.y, obs.width / 2, obs.height / 2);
        ctx.fillRect(obs.x + obs.width / 2, obs.y + obs.height / 2, obs.width / 2, obs.height / 2);
        
        ctx.fillStyle = '#e6e0db';
        ctx.fillRect(obs.x + obs.width / 2, obs.y, obs.width / 2, obs.height / 2);
        ctx.fillRect(obs.x, obs.y + obs.height / 2, obs.width / 2, obs.height / 2);
        
        ctx.fillStyle = '#d3cdc9ff';
    });
  }

  drawEnemies(ctx: CanvasRenderingContext2D, enemies: { x: number; y: number }[]): void {
    ctx.fillStyle = '#c00';
    enemies.forEach(enemy => {
      ctx.fillRect(enemy.x, enemy.y, 40, 40);
    });
  }

  drawBullets(ctx: CanvasRenderingContext2D, bullets: { x: number; y: number }[]): void {
    ctx.fillStyle = '#FFD700';
    bullets.forEach(bullet => {
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  drawTank(ctx: CanvasRenderingContext2D, x: number, y: number, dir: PlayerDirection, color: string = '#1E88E5'): void {
    ctx.save();
    ctx.translate(x, y);
    
    switch(dir) {
      case 'up': break;
      case 'right': ctx.rotate(Math.PI / 2); break;
      case 'down': ctx.rotate(Math.PI); break;
      case 'left': ctx.rotate(Math.PI * 1.5); break;
    }
    
    ctx.fillStyle = color;
    ctx.fillRect(-15, -15, 30, 30);
    
    ctx.fillStyle = '#0D47A1';
    ctx.fillRect(-3, -25, 6, 25);
    
    ctx.restore();
  }

  drawAllPlayers(
    ctx: CanvasRenderingContext2D,
    players: Player[],
    currentSessionId: string,
  ): void{
    players.forEach(player => {

      if (! player || !player.position) return

      const isCurrentPlayer = player.sessionId === currentSessionId;
      
      const color = isCurrentPlayer ? '#1E88E5' : '#E53935';
    
      try {
        this.drawTank(
          ctx,
          player.position.x,
          player.position.y,
          player.direction,
          color
        );

        if (!isCurrentPlayer) {
          this.drawPlayerInfo(ctx, player);
        }
      } catch (error) {
        console.error(`Error rendering player:`, error, player);
      }

    });

  }

  drawPlayerInfo(ctx: CanvasRenderingContext2D, player: Player) {

    if (!player.username) return;
    const username = player.username || 'Player';

    const textX = player.position.x - (username.length * 3 );
    const textY = player.position.y - 30;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(textX - 2, textY - 12, ctx.measureText(username).width + 4, 14);
    
    ctx.fillStyle = '#FFF';
    ctx.font = '10px Arial';
    ctx.fillText(username, textX, textY);

    const healthPercent = player.hearts / 5;
    const healthWidth = 30 * healthPercent;
    
    ctx.fillStyle = '#333';
    ctx.fillRect(player.position.x - 15, player.position.y - 25, 30, 4);
    
    ctx.fillStyle = healthPercent > 0.5 ? '#4CAF50' : '#F44336';
    ctx.fillRect(player.position.x - 15, player.position.y - 25, healthWidth, 4);
    
    ctx.strokeStyle = '#000';
    ctx.strokeRect(player.position.x - 15, player.position.y - 25, 30, 4);
  }
}
