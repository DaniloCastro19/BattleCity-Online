import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild , OnInit} from '@angular/core';
import { Store } from '@ngrx/store';
import { animationFrameScheduler, fromEvent, map, Observable, Subscription, tap, throttle, throttleTime } from 'rxjs';
import { Player, PlayerDirection, PlayerPosition, PlayerStatus } from '../../core/models/player.model';
import { GameState } from '../../core/store/game/game.state';
import { AppState } from '../../core/store/app.state';
import { selectCurrentPlayer, selectPlayerHealth, selectPlayerState, selectPlayerStatus, selectPlayerPosition, selectPlayerDirection, selectPlayerScore, selectPlayerAmmo} from '../../core/store/player/player.selector';
import { incrementScore, playerShoot, updatePlayerDirection, updatePlayerPosition } from '../../core/store/player/player.actions';

@Component({
  selector: 'app-game-canvas',
  imports: [CommonModule],
  standalone:true,
  templateUrl: './game-canvas.component.html',
  styleUrl: './game-canvas.component.scss'
})
export class GameCanvasComponent implements OnInit, AfterViewInit, OnDestroy{

  MAP_X_LIMIT:number = 800;
  MAP_Y_LIMIT:number = 600;

  // Canvas Properties
  @ViewChild('canvasBattlefield') canvasRef!: ElementRef<HTMLCanvasElement>;
  private canvasContext!: CanvasRenderingContext2D;
  private animationFrameId: number | null = null;
  
  // Player state observables
  player$!: Observable<Player | null>;
  health$!: Observable<number>;
  status$!: Observable<PlayerStatus>;
  position$!: Observable<PlayerPosition>;
  direction$!: Observable<PlayerDirection>;
  score$!: Observable<number>;
  ammo$!: Observable<number>;
  
  // Local state for rendering
  private tankImage!: HTMLImageElement;
  private bulletImage!: HTMLImageElement;
  private enemyTankImage!: HTMLImageElement;
  private obstacles: {x: number; y: number; width: number; height: number}[] = [];
  private enemies: {x: number; y: number; health: number}[] = [];
  
  // Score Pop-ups
  scorePopUps: {points: number; x:number;y:number;id:number;}[] = [];
  private popupCounter = 0;

  constructor(private store:Store<AppState> ){
    this.player$ = this.store.select(selectCurrentPlayer);
    this.health$ = this.store.select(selectPlayerHealth);
    this.status$ = this.store.select(selectPlayerStatus);
    this.position$ = this.store.select(selectPlayerPosition);
    this.direction$ = this.store.select(selectPlayerDirection);
    this.score$ = this.store.select(selectPlayerScore);
    this.ammo$ = this.store.select(selectPlayerAmmo);
  }

  ngOnInit(): void {
    // Images initialization

    // Obstacles creation
    for (let index = 0; index< 15; index++){
      this.obstacles.push({
        x: Math.random() * 700,
        y: Math.random() * 500,
        width: 40,
        height: 40
      });
    };
    // Enemies creation
    for (let index = 0; index< 5; index++){
      this.enemies.push({
        x: Math.random() * 700,
        y: Math.random() * 500,
        health: 100
      });
    };
  }

  ngAfterViewInit(): void {
    const canvasElement = this.canvasRef.nativeElement;
    this.canvasContext = canvasElement.getContext('2d')!;
    canvasElement.width = this.MAP_X_LIMIT;
    canvasElement.height = this.MAP_Y_LIMIT;
    
  }

  ngOnDestroy(): void {
    if (this.animationFrameId){
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  setupControls() {
    window.addEventListener('keydown', (e) => {
      switch(e.key){
            case 'ArrowUp':
            case 'w':
              this.store.dispatch(updatePlayerDirection({direction: 'up'}));
              this.moveTank(0, -5 );
              break;
            case 'ArrowDown':
            case 's':
              this.store.dispatch(updatePlayerDirection({direction: 'down'}));
              this.moveTank(0, 5);
              break;
            case 'ArrowLeft':
            case 'a': 
              this.store.dispatch(updatePlayerDirection({direction: 'left'}));
              this.moveTank(-5, 0 );
              break;
            case 'ArrowRight':
            case 'd': 
              this.store.dispatch(updatePlayerDirection({direction: 'right'}));
              this.moveTank(5, 0);
              break;
            case ' ': // Shoot event
              this.store.dispatch(playerShoot())
              break; 
            default: return;
          }
    });
    
  }
  private moveTank(deltaX: number, deltaY: number) {
    this.position$.subscribe(position => {
      const newX = Math.max(0, Math.min(760, position.x+ deltaX));
      const newY = Math.max(0, Math.min(560, position.y+ deltaY));

      // Verify collisions with obstacles
      if (!this.checkCollision(newX, newY, 40, 40)){
        this.store.dispatch(updatePlayerPosition({position:{x: newX, y:newY}}));
      }
    }).unsubscribe()
  }

  checkCollision(x: number, y: number, width: number, height: number) {
    return this.obstacles.some(obstacle => {
      return x < obstacle.x + obstacle.width &&
        x + width > obstacle.x &&
        y < obstacle.y + obstacle.height &&
        y + height > obstacle.y;
    });
  }

  private gameLoop(){
    this.update();
    this.render();
    this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
  }
  update() {
    // Obstacles destruction simutation
    if (Math.random() < 0.001 && this.obstacles.length > 0){
      const obstacleIndex = Math.floor(Math.random() * this.obstacles.length);
      const obstacle = this.obstacles[obstacleIndex];
      this.destroyObstacle(obstacleIndex, obstacle.x, obstacle.y);
    }

    // Obstacles destruction simutation
    if (Math.random() < 0.005 && this.enemies.length > 0){
      const enemyIndex = Math.floor(Math.random() * this.enemies.length);
      const enemy = this.enemies[enemyIndex];
      this.destroyEnemy(enemyIndex, enemy.x, enemy.y);
    }
    // Update score popups 
    this.scorePopUps = this.scorePopUps.filter(popup => {
      popup.y -= 1; // Move above
      return popup.y > 100; // Delete when cames out the display
    });
  }

  render() {
    const canvas = this.canvasRef.nativeElement;

    // Clean canvas
    this.canvasContext.clearRect(0,0, canvas.width, canvas.height);

    // Draw background
    this.canvasContext.fillStyle = '#2f7e2fff';
    this.canvasContext.fillRect(0,0, canvas.width, canvas.height);

    // Draw obstacles
    this.canvasContext.fillStyle = '#e0cdbfff';
    this.obstacles.forEach(obs => {
      this.canvasContext.fillRect(obs.x, obs.y, obs.width, obs.height);
    });

    // Draw enemies
      this.enemies.forEach(enemy => {
        this.canvasContext.drawImage(this.enemyTankImage, enemy.x, enemy.y, 40, 40);
    });

    // Draw player

    this.position$.subscribe(position => {
      this.direction$.subscribe(direction => {
        this.drawTank(position.x, position.y, direction, this.tankImage);
      }).unsubscribe()
    }).unsubscribe
      this.enemies.forEach(enemy => {
        this.canvasContext.drawImage(this.enemyTankImage, enemy.x, enemy.y, 40, 40);
    });
    
    // Draw score popups
    this.canvasContext.fillStyle = '#ebc427ff';
    this.canvasContext.font = '20px';

  }


  private drawTank(x: number, y: number, direction: string, image: HTMLImageElement) {
    this.canvasContext.save();
    this.canvasContext.translate(x + 20, y + 20); // Tank core
    
    switch(direction) {
      case 'up': break;
      case 'right': this.canvasContext.rotate(Math.PI / 2); break;
      case 'down': this.canvasContext.rotate(Math.PI); break;
      case 'left': this.canvasContext.rotate(Math.PI * 1.5); break;
    }
    
    this.canvasContext.drawImage(image, -20, -20, 40, 40);
    this.canvasContext.restore();
  }

  destroyObstacle(index: number, x: number, y: number) {
    this.obstacles.splice(index, 1);
    const points = 50;
    this.store.dispatch(incrementScore({ points }));
    this.addScorePopup(points, x, y);
  }

  destroyEnemy(index: number, x: number, y: number) {
    this.enemies.splice(index, 1);
    const points = 100;
    this.store.dispatch(incrementScore({ points }));
    this.addScorePopup(points, x, y);
  }

  // Add score popup
  addScorePopup(points: number, x: number, y: number) {
    this.scorePopUps.push({
      points,
      x,
      y,
      id: this.popupCounter++
    });
  }

  getStatusText(status: PlayerStatus): string {
    switch(status) {
      case 'alive': return 'Alive';
      case 'injured': return 'Injured';
      case 'dead': return 'Dead';
      default: return 'Unknown';
    }
  }

  // get health hearts
  getHearts(health: number): number[] {
    const heartCount = Math.ceil(health / 20);
    return new Array(5).fill(0).map((_, i) => i < heartCount ? 1 : 0);
  }

  restartGame() {
    // Reload game logic
    location.reload();
  }
}

