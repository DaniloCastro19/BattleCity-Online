import { inject, Injectable } from '@angular/core';
import { PlayerStore } from '../../store/player/player.state';
import { GameStore } from '../../store/game/game.store';
import { Player } from '../../models/player.model';
import { GameHubService } from '../hubs/game-hub.service';

@Injectable({
  providedIn: 'root'
})
export class PlayerSyncService {
  private playerStore = inject(PlayerStore);
  private gameStore = inject(GameStore);
  private gameHubService = inject(GameHubService);


  // Syncs local state with global state & hub
  async syncPlayerState(): Promise<void> {
    const playerState = {
      sessionId: this.gameStore.currentPlayerId(),
      position: this.playerStore.position(),
      direction: this.playerStore.direction(),
      hearts: this.playerStore.hearts(),
      score: this.playerStore.score(),
      ammo: this.playerStore.ammo(),
      status: this.playerStore.status(),
    }

    try {
      await this.gameHubService.updatePlayerState(playerState);
    }catch (error) {
      console.error('Eror syncing player state: ', error);
    }
  }

  async syncPlayerPosition(): Promise<void> {
    const positionUpdate = {
      sessionId: this.gameStore.currentPlayerId(),
      position: this.playerStore.position(),
      direction: this.playerStore.direction()
    };
    try {
      await this.gameHubService.updatePlayerState(positionUpdate);
    }catch (error) {
      console.error('Eror syncing player position: ', error);
    }
  }

  constructor() { }
}
