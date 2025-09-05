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

  drawObstacles(ctx: CanvasRenderingContext2D, obstacles: { x: number; y: number }[]): void {
    ctx.fillStyle = '#d3cdc9ff';
    obstacles.forEach(obs => {
      ctx.fillRect(obs.x, obs.y, 40, 40);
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
      const isCurrentPlayer = player.sessionId === currentSessionId;
      this.drawTank(
        ctx,
        player.position.x,
        player.position.y,
        player.direction,
        isCurrentPlayer ? '#1E88E5' : '#E53935' 
      );

      if (!isCurrentPlayer) {
        this.drawPlayerInfo(ctx, player);
      }

    });

  }

  drawPlayerInfo(ctx: CanvasRenderingContext2D, player: Player) {
    const username = player.username || 'Player';

      ctx.fillStyle = '#FFF';
      ctx.font = '10px Arial';

      const textX = player.position.x - (username.length * 3 );
      const textY = player.position.y - 30;

      ctx.fillText(player.username, textX , textY)
  
      const heatlhWidth = 30 * (player.hearts / 5);
      ctx.fillStyle = '#FF0000';

      ctx.fillRect(player.position.x - 15, player.position.y - 25, heatlhWidth, 3);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(player.position.x - 15, player.position.y - 25, 30, 3);
    }
}
