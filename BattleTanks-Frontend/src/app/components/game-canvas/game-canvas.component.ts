import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { fromEvent, Observable, Subscription } from 'rxjs';
import { AppState } from '../../core/store/app.state';
import { 
  selectCurrentPlayer, 
  selectPlayerHealth, 
  selectPlayerStatus, 
  selectPlayerScore, 
  selectPlayerAmmo 
} from '../../core/store/player/player.selector';
import { 
  playerShoot, 
  updatePlayerDirection, 
  updatePlayerPosition 
} from '../../core/store/player/player.actions';
import { Player, PlayerDirection, PlayerStatus } from '../../core/models/player.model';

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

  // State observables
  player$: Observable<Player | null>;
  health$: Observable<number>;
  status$: Observable<PlayerStatus>;
  score$: Observable<number>;
  ammo$: Observable<number>;

  // Game local state
  private playerX = 400;
  private playerY = 300;
  private playerDir: PlayerDirection = 'up';
  private obstacles: {x: number; y: number}[] = [];
  private enemies: {x: number; y: number}[] = [];
  private bullets: {x: number; y: number; dir: PlayerDirection}[] = [];

  constructor(private store: Store<AppState>) {
    this.player$ = this.store.select(selectCurrentPlayer);
    this.health$ = this.store.select(selectPlayerHealth);
    this.status$ = this.store.select(selectPlayerStatus);
    this.score$ = this.store.select(selectPlayerScore);
    this.ammo$ = this.store.select(selectPlayerAmmo);
  }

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
    const newX = Math.max(30, Math.min(770, this.playerX + dx));
    const newY = Math.max(30, Math.min(570, this.playerY + dy));
    
    // Verify obstacles collisions
    if (!this.checkCollision(newX, newY)) {
      this.playerX = newX;
      this.playerY = newY;
      this.playerDir = dir;
      this.store.dispatch(updatePlayerDirection({ direction: dir }));
      this.store.dispatch(updatePlayerPosition({ position: { x: newX, y: newY } }));
    }
  }

  private shoot() {
    this.store.dispatch(playerShoot());
    
    // Create a bullet from player current position
    this.bullets.push({
      x: this.playerX,
      y: this.playerY,
      dir: this.playerDir
    });
  }

  private checkCollision(x: number, y: number): boolean {
    // Obstacles collisions
    return this.obstacles.some(obs => {
      return Math.abs(x - obs.x) < 40 && Math.abs(y - obs.y) < 40;
    });
  }

  private gameLoop() {
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }

  private update() {
    // Move bullet
    this.bullets.forEach(bullet => {
      switch(bullet.dir) {
        case 'up': bullet.y -= 10; break;
        case 'down': bullet.y += 10; break;
        case 'left': bullet.x -= 10; break;
        case 'right': bullet.x += 10; break;
      }
    });
    
    // Delete bullet out of canvas
    this.bullets = this.bullets.filter(b => 
      b.x > 0 && b.x < 800 && b.y > 0 && b.y < 600
    );
  }

  private render() {
    const ctx = this.ctx;
    const canvas = this.canvasRef.nativeElement;
    
    // Clean canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#2f7e2f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Obstacles
    ctx.fillStyle = '#8B4513';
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
    this.drawTank(this.playerX, this.playerY, this.playerDir);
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
