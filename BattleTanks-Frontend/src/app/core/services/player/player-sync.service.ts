import { inject, Injectable } from '@angular/core';
import { PlayerStore } from '../../store/player/player.state';
import { GameStore } from '../../store/game/game.store';
import { GameHubManagerService } from '../hubs/game-hub-manager.service';
import { Player } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class PlayerSyncService {
  private playerStore = inject(PlayerStore);
  private gameStore = inject(GameStore);
  private gameHubManager = inject(GameHubManagerService);


  // Syncs local state with global state & hub
  async syncPlayerState(): Promise<void> {
    const currentPlayer = this.playerStore.currentPlayer();
    
    if (currentPlayer.sessionId) {
      this.gameStore.updatePlayer(currentPlayer);
      await this.gameHubManager.updatePlayerState(currentPlayer);
    }
  }

  async syncPlayerPosition(): Promise<void> {
    const currentPlayer = this.playerStore.currentPlayer();
    
    if (currentPlayer.sessionId) {
      await this.gameHubManager.updatePlayerState({
        sessionId: currentPlayer.sessionId,
        position: currentPlayer.position,
        direction: currentPlayer.direction
      } as Partial<Player>);
    }
  }

  constructor() { }
}
