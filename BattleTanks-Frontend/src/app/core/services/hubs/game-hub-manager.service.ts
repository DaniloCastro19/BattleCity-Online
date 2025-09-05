import { inject, Injectable, OnDestroy } from '@angular/core';
import { GameHubService } from './game-hub.service';
import { GameStore } from '../../store/game/game.store';
import { Subscription } from 'rxjs';
import { Player } from '../../models/player.model';
import { MatchCoordinationService } from './match-coordination.service';

@Injectable({
  providedIn: 'root'
})
export class GameHubManagerService implements OnDestroy{
    private gameHubService = inject(GameHubService);
    private gameStore = inject(GameStore);
    private matchCoordination = inject(MatchCoordinationService);
    private subscriptions: Subscription[] = [];

    async initialize(): Promise <void> {
      this.setupListeners();
      return this.gameHubService.connect();
    }
    private setupListeners() {
        this.subscriptions.push(
            this.gameHubService.playerRegistered$.subscribe(player => {
                this.gameStore.addPlayer(player);
            }),

            this.gameHubService.playerStateUpdated$.subscribe(player => {
                this.gameStore.updatePlayer(player);
            }),

            this.gameHubService.bulletFired$.subscribe(data => {
                this.gameStore.addBullet(data);
            }),

            this.gameHubService.collisionOccurred$.subscribe(({ shooterId, targetId }) => {
                this.gameStore.processCollision(shooterId, targetId);
            }),

            this.gameHubService.currentPlayers$.subscribe(players => {
                this.gameStore.setPlayers(players);
            })
        );
    }
    
    registerPlayer(player: Player) {
        return this.gameHubService.registerPlayer(player);
    }

    updatePlayerState(player: Partial<Player>) {
        return this.gameHubService.updatePlayerState(player);
    }

    playerShoot(sessionId: string, bullet: any) {
        return this.gameHubService.playerShoot(sessionId, bullet);
    }

    reportCollision(shooterSessionId: string, targetSessionId: string) {
        return this.gameHubService.reportGameCollision(shooterSessionId, targetSessionId);
    }

    ngOnDestroy() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
    }


    constructor() {}
}
