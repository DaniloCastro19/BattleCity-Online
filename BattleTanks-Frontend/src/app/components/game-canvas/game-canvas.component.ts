import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { fromEvent, Observable, Subscription } from 'rxjs';

import { PlayerDirection, PlayerStatus } from '../../core/models/player.model';
import { PlayerStore } from '../../core/store/player/player.state';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-canvas.component.html',
  styleUrl: './game-canvas.component.scss'

})
export class GameCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId!: number;
  private keySub!: Subscription;

  playerStore = inject(PlayerStore);
  
  // Signal store access
  position = this.playerStore.position;
  direction = this.playerStore.direction;
  status = this.playerStore.status;
  health = this.playerStore.health;
  score = this.playerStore.score;
  ammo = this.playerStore.ammo;

  private obstacles: {x: number; y: number}[] = [];
  private enemies: {x: number; y: number}[] = [];
  private bullets: {x: number; y: number; dir: PlayerDirection}[] = [];
  public currentScore = 0;


  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.setupGame();
    this.setupControls();
    this.gameLoop();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);
    this.keySub?.unsubscribe();
  }

  private setupGame() {
    // Generate obstacles
    for (let i = 0; i < 10; i++) {
      this.obstacles.push({
        x: Math.floor(Math.random() * 740),
        y: Math.floor(Math.random() * 540)
      });
    }
    
    // Generate enemies
    for (let i = 0; i < 4; i++) {
      this.enemies.push({
        x: Math.floor(Math.random() * 740),
        y: Math.floor(Math.random() * 540)
      });
    }
  }

  private setupControls() {
    this.keySub = fromEvent<KeyboardEvent>(document, 'keydown').subscribe(e => {
      switch(e.key) {
        case 'ArrowUp':
        case 'w': this.movePlayer(0, -5, 'up'); break;
        case 'ArrowDown':
        case 's': this.movePlayer(0, 5, 'down'); break;
        case 'ArrowLeft':
        case 'a': this.movePlayer(-5, 0, 'left'); break;
        case 'ArrowRight':
        case 'd': this.movePlayer(5, 0, 'right'); break;
        case ' ': this.shoot(); break;
      }
    });
  }

  private movePlayer(dx: number, dy: number, dir: PlayerDirection) {
    const currentPosition = this.position();
    const newX = Math.max(30, Math.min(770, currentPosition.x + dx));
    const newY = Math.max(30, Math.min(570, currentPosition.y+ dy));
    
    // Verify obstacles collisions
    if (!this.checkPlayerCollision(newX, newY)) {
      this.playerStore.updatePosition({x: newX, y: newY});
      this.playerStore.updateDirection(dir);
    }
  }

  private shoot() {

    if(this.playerStore.shoot()){
      const currentPosition = this.position();
    
    // Create a bullet from player current position
    this.bullets.push({
      x: currentPosition.x,
      y: currentPosition.y,
      dir: this.direction()
    });
  }
  }

    private checkPlayerCollision(x: number, y: number): boolean {
    // Player collision box (tank body)
    const playerBox = {x, y, width: 30, height: 30};
    
    return this.checkCollision(playerBox);
  }

  private checkCollision(object: {x: number; y: number; width: number; height: number}): boolean {
    // Check collision with obstacles
    const obstacleCollision = this.obstacles.some(obs => {
      return object.x < obs.x + 40 &&
             object.x + object.width > obs.x &&
             object.y < obs.y + 40 &&
             object.y + object.height > obs.y;
    });

    // Check collision with enemies
    const enemyCollision = this.enemies.some(enemy => {
      return object.x < enemy.x + 40 &&
             object.x + object.width > enemy.x &&
             object.y < enemy.y + 40 &&
             object.y + object.height > enemy.y;
    });

    return obstacleCollision || enemyCollision;
  }

  private gameLoop() {
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }

  private update() {
    // Move bullets and check collisions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];

      // Move bullet based on direction
      switch(bullet.dir) {
        case 'up': bullet.y -= 10; break;
        case 'down': bullet.y += 10; break;
        case 'left': bullet.x -= 10; break;
        case 'right': bullet.x += 10; break;
      }

      // Bullet collision box
      const bulletBox = {x: bullet.x - 5, y: bullet.y - 5, width: 10, height: 10};
      
      // Check bullet collisions
      if (this.checkBulletCollision(bulletBox, i)) {
        this.bullets.splice(i, 1);
      }
    }
    
    // Delete bullets that are out of canvas
    this.bullets = this.bullets.filter(b => 
      b.x > 0 && b.x < 800 && b.y > 0 && b.y < 600
    );
  }

  private checkBulletCollision(bulletBox: {x: number; y: number; width: number; height: number}, bulletIndex: number): boolean {
    // Check collision with obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      const obstacleBox = {x: obstacle.x, y: obstacle.y, width: 40, height: 40};
      
      if (this.isColliding(bulletBox, obstacleBox)) {
        this.obstacles.splice(i, 1);
        this.playerStore.incrementScore(50);
        return true;
      }
    }

    // Check collision with enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      const enemyBox = {x: enemy.x, y: enemy.y, width: 40, height: 40};
      
      if (this.isColliding(bulletBox, enemyBox)) {
        
        // Remove enemy
        this.enemies.splice(i, 1);
        this.playerStore.incrementScore(100);
        return true;
      }
    }
    return false;
  }

  private isColliding(rect1: {x: number; y: number; width: number; height: number}, 
                     rect2: {x: number; y: number; width: number; height: number}): boolean {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }


  private render() {
    const ctx = this.ctx;
    const canvas = this.canvasRef.nativeElement;
    const playerPosition = this.position();
    
    // Clean canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#2f7e2f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Obstacles
    ctx.fillStyle = '#d3cdc9ff';
    this.obstacles.forEach(obs => {
      ctx.fillRect(obs.x, obs.y, 40, 40);
    });
    
    // Draw Enemies
    ctx.fillStyle = '#c00';
    this.enemies.forEach(enemy => {
      ctx.fillRect(enemy.x, enemy.y, 40, 40);
    });
    
    // Draw bullets
    ctx.fillStyle = '#FFD700';
    this.bullets.forEach(bullet => {
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Draw player
    ctx.fillStyle = '#1E88E5';
    this.drawTank(playerPosition.x, playerPosition.y, this.direction());
  }

  private drawTank(x: number, y: number, dir: PlayerDirection) {
    this.ctx.save();
    this.ctx.translate(x, y);
    
    // Rotate by direction
    switch(dir) {
      case 'up': break;
      case 'right': this.ctx.rotate(Math.PI / 2); break;
      case 'down': this.ctx.rotate(Math.PI); break;
      case 'left': this.ctx.rotate(Math.PI * 1.5); break;
    }
    
    // Tank body
    this.ctx.fillStyle = '#1E88E5';
    this.ctx.fillRect(-15, -15, 30, 30);
    
    // Tank canyon
    this.ctx.fillStyle = '#0D47A1';
    this.ctx.fillRect(-3, -25, 6, 25);
    
    this.ctx.restore();
  }

  getStatusText(status: PlayerStatus): string {
    return status === 'alive' ? 'Alive' : 
           status === 'injured' ? 'Injured' : 'Dead';
  }

  getHearts(health: number): number[] {
    const hearts = [];
    const fullHearts = Math.floor(health / 20);
    
    for (let i = 0; i < 5; i++) {
      hearts.push(i < fullHearts ? 1 : 0);
    }
    
    return hearts;
  }
}
