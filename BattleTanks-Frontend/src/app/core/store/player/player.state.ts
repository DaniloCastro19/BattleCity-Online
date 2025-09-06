import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { Player, PlayerDirection, PlayerPosition, PlayerStatus } from '../../models/player.model';
import { computed } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

interface PlayerState {
  player: Player;
}

export const initialPlayerState: PlayerState = {
  player: {
      sessionId: '',
      username: 'Guest',
      position: { x: 400, y: 300 },
      direction: 'up',
      status: 'Alive',
      hearts: 5,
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
    hearts: computed(() => player().hearts),
    score: computed(() => player().score),
    ammo: computed(() => player().ammo),
    currentPlayer: computed(() => player()),

    position$: computed(() => toObservable(computed(() => player().position))),
    direction$: computed(() => toObservable(computed(() => player().direction))),
    hearts$: computed(() => toObservable(computed(() => player().hearts))),
    score$: computed(() => toObservable(computed(() => player().score))),
    ammo$: computed(() => toObservable(computed(() => player().ammo))),
    status$: computed(() => toObservable(computed(() => player().status))),
    player$: computed(() => toObservable(computed(() => player())))
  })),
  
  withMethods((store) => ({
    updatePosition(position: PlayerPosition) {
      patchState(store, state => ({
        player: { ...state.player, position }
      }));
    },

    updateUsername(username: string) {
      patchState(store, state => ({
        player: { ...state.player, username }
      }));
    },
    
    updateDirection(direction: PlayerDirection) {
      patchState(store, state => ({
        player: { ...state.player, direction }
      }));
    },

    setSessionId(sessionId: string) {
      patchState(store, state => ({
        player: { ...state.player, sessionId }
      }));
    },


    updatePlayer(updates: Partial<Player>) {
      patchState(store, state => ({
        player: { ...state.player, ...updates }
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
    
    takeDamage(){

      const currenHearths = store.player().hearts
      const newHearths = Math.max(0, currenHearths - 1);

      let newStatus:PlayerStatus;
      if(newHearths >=4){
        newStatus = 'Alive';
      }else if(newHearths >= 1){
        newStatus = 'Injured';
      }else {
        newStatus = 'Dead';
      }
      patchState(store, state => ({
        player: {
          ...state.player,
          hearts: newHearths,
          status: newStatus
        }
      }));
    },
  }))
);
