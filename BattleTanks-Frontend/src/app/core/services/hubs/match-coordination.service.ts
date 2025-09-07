import { inject, Injectable } from '@angular/core';
import { RoomHubService } from './room-hub.service';
import { GameHubService } from './game-hub.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import {v4 as uuidv4} from 'uuid';
import { Player } from '../../models/player.model';
import { GameStore } from '../../store/game/game.store';
import { PlayerStore } from '../../store/player/player.state';

@Injectable({
  providedIn: 'root'
})
export class MatchCoordinationService {

  private currentRoomId: string | null = null;
  private currentMatchId!: string;
  private currentSessionId: string | null = null;

  private gameStore = inject(GameStore);
  private playerStore = inject(PlayerStore);

  constructor(
    private router: Router,
    private roomHubService: RoomHubService,
    private gameHubService: GameHubService,
    private authService: AuthService,
  ) { 
    this.setupRoomHubListeners();
    this.setupGameHubListeners();
  }

  setupRoomHubListeners() {
   this.roomHubService.gameStarted$.subscribe(matchId => {
      this.currentMatchId = matchId;
      this.prepareForGame(matchId);
    });

    this.roomHubService.redirectToGame$.subscribe(matchId => {
      this.router.navigate(['/game', matchId]);
    });
  }

  setupGameHubListeners() {
    this.gameHubService.matchEnded$.subscribe(matchId => {
      if (this.currentMatchId === matchId) {
        // this.cleanupAfterGame();
      }
    });
  }


  async joinRoom(roomId: string): Promise<void> {
    this.currentRoomId = roomId;
    await this.roomHubService.connect();
    await this.roomHubService.joinRoom(roomId);
  }

  async startGame(): Promise<void> {
    console.log("current room id:", this.currentRoomId);
    
    if (this.currentRoomId) {
      await this.roomHubService.startGame(this.currentRoomId);
      // await this.gameHubService.joinMatch(this.currentMatchId, this.currentSessionId);
    }
  }
  
  async leaveRoom(): Promise<void> {
    if (this.currentRoomId) {
      await this.roomHubService.leaveRoom(this.currentRoomId);
      this.currentRoomId = null;
    }
    this.roomHubService.disconnect();
  }

  private async prepareForGame(matchId: string): Promise<void>{

    // Create sessionId
    this.currentSessionId = this.generateSessionId();
    
    // Stores sync
    this.gameStore.setCurrentPlayerId(this.currentSessionId);
    this.playerStore.setSessionId(this.currentSessionId);
    
    // Create player state object
    const playerState = this.createPlayerState(matchId);

    // Game events
    await this.gameHubService.connect();
    await this.gameHubService.joinMatch(matchId, this.currentSessionId);
    await this.gameHubService.requestObstacles(matchId);
    
    await this.gameHubService.registerPlayer(playerState);

    // Update local stores
    this.playerStore.updatePlayer(playerState);

  }
  
  private createPlayerState(matchId: string): any {
    return {
      sessionId: this.currentSessionId,
      userId: this.authService.getUserId(),
      username: this.authService.getUsername(),
      matchId: matchId,
      position: { x: this.getRandomPositionNumber(), y: this.getRandomPositionNumber() },
      direction: this.getRandomDirection(),
      hearts: 5,
      score: 0,
      ammo: 10,
      status: 'Alive'
    };
  
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private getRandomDirection(): any {
    const positions = ["up","down","left","right"];
    const randomIndex = Math.floor(Math.random() * positions.length);
    return positions[randomIndex];
  }

  private getRandomPositionNumber(): number {
    const min = Math.ceil(1);
    const max = Math.ceil(800);
    return Math.floor(Math.random() * (max - min +1)) + min // +1 makes the max inclusive 
  }

  // private cleanupAfterGame() {
  //   this.currentMatchId = null;
  //   this.currentSessionId = null;
  //   this.gameHubService.disconnect();
  // }
  
  getCurrentSessionId(): string | null {
    return this.currentSessionId;
  }

  getCurrentMatchId(): string | null {
    return this.currentMatchId;
  }

  setCurrentMatchId(matchId:string): void {
    this.currentMatchId = matchId;
  }

}
