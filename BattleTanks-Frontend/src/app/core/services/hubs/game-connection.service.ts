import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../../environments/environment.development';
import { Router } from '@angular/router';
import {v4 as uuidv4} from 'uuid';
import { Player } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class GameConnectionService {

  private roomHubConnection: HubConnection;
  private gameHubConnection: HubConnection;
  private currentMatchId: string | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.roomHubConnection = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/roomHub`)
      .build()

    this.gameHubConnection = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/gameHub`)
      .build()
  }

  async connectToRoom(roomId: string): Promise<void>{
    await this.roomHubConnection.start();
    await this.roomHubConnection.invoke("JoinRoom", roomId);


    this.roomHubConnection.on("GameStarted", (matchId: string) => {
      this.currentMatchId = matchId;
      this.prepareForGame(matchId);
    });

    this.roomHubConnection.on('RedirectToGame', (matchId: string) => {
      this.redirectToGame(matchId);
    });
  }

  async connectToGame(matchId: string, sessionId: string): Promise<void>{
    await this.gameHubConnection.start();
    await this.gameHubConnection.invoke("JoinMatch", matchId, sessionId);
  }

  private async prepareForGame(matchId: string): Promise<void>{
    const sessionId = this.generateSessionId();

    const playerState: Player = {
      sessionId: sessionId,
      username: this.authService.getUsername(),
      hearts: 5,
      position: {
        x: this.getRandomPositionNumber(),
        y: this.getRandomPositionNumber(),
      },
      score: 0,
      ammo: 20,
      direction: this.getRandomDirection(),
      status: "Alive"
    };

    sessionStorage.setItem("currentPlayer", JSON.stringify(playerState));

    await this.connectToGame(matchId, sessionId);

    await this.gameHubConnection.invoke('RegisterPlayer', playerState);

  }

  private redirectToGame(matchId: string): void {
    this.router.navigate(['/game', matchId]);
  }

  getRandomDirection(): any {
    const positions = ["up","down","left","right"];
    const randomIndex = Math.floor(Math.random() * positions.length);
    return positions[randomIndex];
  }

  getRandomPositionNumber(): number {
    const min = Math.ceil(1);
    const max = Math.ceil(800);
    return Math.floor(Math.random() * (max - min +1)) + min // +1 makes the max inclusive 
  
  }
  generateSessionId(): string {
    const sessionId = uuidv4();
    return sessionId; 
  }
}
