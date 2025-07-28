import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { Player, PlayerDirection, PlayerPosition, PlayerStatus } from '../../models/player.model';
import { computed } from '@angular/core';
interface PlayerState {
  player: Player;
}

export const initialPlayerState: PlayerState = {
  player: {
      userId: 'Guest',
      position: { x: 400, y: 300 },
      direction: 'up',
      status: 'alive',
      health: 100,
      score: 0,
      ammo: 20,
  }
};

export const PlayerStore = signalStore(
  { providedIn: 'root' },
  withState(initialPlayerState),
  
  withComputed(({player}) => ({
    position:  computed(() => player().position),
    direction: computed(() => player().direction),
    status: computed(() => player().status),
    health: computed(() => player().health),
    score: computed(() => player().score),
    ammo: computed(() => player().ammo)
  })),
  
  withMethods((store) => ({
    updatePosition(position: PlayerPosition) {
      patchState(store, state => ({
        player: { ...state.player, position }
      }));
    },
    
    updateDirection(direction: PlayerDirection) {
      patchState(store, state => ({
        player: { ...state.player, direction }
      }));
    },
    
    shoot() {
      if (store.player().ammo > 0) {
        patchState(store, state => ({
          player: { 
            ...state.player, 
            ammo: state.player.ammo - 1 
          }
        }));
        return true;
      }
      return false;
    },
    
    incrementScore(points: number) {
      patchState(store, state => ({
        player: { 
          ...state.player, 
          score: state.player.score + points 
        }
      }));
    },

  }))
);