import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { animationFrameScheduler, fromEvent, map, Observable, Subscription, tap, throttle, throttleTime } from 'rxjs';
import { Player } from '../../core/models/player.model';
import { GameState } from '../../core/store/game/game.state';
import { AppState } from '../../core/store/app.state';
import { selectPlayerState } from '../../core/store/player/player.selector';

@Component({
  selector: 'app-game-canvas',
  imports: [CommonModule],
  standalone:true,
  templateUrl: './game-canvas.component.html',
  styleUrl: './game-canvas.component.scss'
})
export class GameCanvasComponent implements AfterViewInit, OnDestroy{

  // Canvas Data
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private canvasContext!: CanvasRenderingContext2D;
  private subs!: Subscription;
  private tankStatus = {x:200, y:150, width:30, height:20, speed: 5};
  
  // Player Data
  player$!: Observable<Player>;
  gameState$!: Observable<GameState>;

  constructor(private store:Store<AppState> ){
        this.player$ = this.store.select(selectPlayerState);
  }

  ngAfterViewInit(): void {
    const canvasElement = this.canvasRef.nativeElement;
    this.canvasContext = canvasElement.getContext('2d')!;
    
    this.subs = fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        throttleTime(16, animationFrameScheduler),
        map(e => e.key),
        tap(key => this.updateTankPosition(key))
      )
      .subscribe(() => this.draw());
    
      this.draw();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
  updateTankPosition(key: string) {
    const {x, y, width, height, speed} = this.tankStatus;

    const canvas = this.canvasRef.nativeElement;
    let newX = x, newY = y;

    switch(key){
      case 'ArrowUp':
      case 'w': newY = Math.max(0, y - speed); break;
      case 'ArrowDown':
      case 's': newY = Math.min(canvas.height - height, y + speed); break;
      case 'ArrowLeft':
      case 'a': newX = Math.max(0, x - speed); break;
      case 'ArrowRight':
      case 'd': newX = Math.min(canvas.width - width, x + speed); break;
      default: return;
    }

    this.tankStatus.x = newX;
    this.tankStatus.y = newY;

  }

  private draw(){
    const {x,y,width, height} = this.tankStatus;
    const canvas = this.canvasRef.nativeElement;

    this.canvasContext.clearRect(0,0, canvas.width, canvas.height);
    this.canvasContext.fillStyle = '#0b6d03ff';
    this.canvasContext.fillRect(x, y, width, height);
  }
}
