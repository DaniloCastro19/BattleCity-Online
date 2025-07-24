import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {fromEventPattern, map, catchError, mergeMap, of, from, tap, withLatestFrom} from 'rxjs';
import * as PlayerActions from './player.actions';
import { GameSignalRService } from '../../services/signalR/game-signal-r.service';
import { Store } from '@ngrx/store';
import { AppState } from '../app.state';
import { selectCurrentPlayer, selectPlayerSessionId } from './player.selector';

@Injectable()
export class PlayerEffects {
    private actions$ = inject(Actions);
    private gameSignalrService = inject(GameSignalRService);
    private store = inject(Store<AppState>);
    constructor(){}
    registerPlayer$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PlayerActions.createPlayerSuccess),
            tap(({player}) => {
                this.gameSignalrService.registerPlayer(player);
            })
        ), { dispatch: false }
    );

    syncPlayerState$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                PlayerActions.updatePlayerPosition,
                PlayerActions.updatePlayerHealth,
                PlayerActions.updatePlayerScore,
                PlayerActions.updatePlayerAmmo,
                PlayerActions.updatePlayerStatus,
            ),
            withLatestFrom(this.store.select(selectCurrentPlayer)),
            tap(([action, player]) => {
                if (player){
                    this.gameSignalrService.updatePlayerState(player)
                }
            })
        ),{ dispatch: false }
    );

    playerShoot$ = createEffect(() => 
        this.actions$.pipe(
            ofType(PlayerActions.playerShoot),
            withLatestFrom(
                this.store.select(selectCurrentPlayer),
                this.store.select(selectPlayerSessionId),
            ),
            tap(([action, player, sessionId]) => {
                if (player && sessionId) {
                    const bullet = {
                        position: player.position,
                        direction: player.direction,
                        speed: 10,
                    };
                    this.gameSignalrService.playerShoot(sessionId, bullet);
                }
            }) 
        ),{ dispatch: false }
    )

  remotePlayerUpdated$ = createEffect(() =>
    this.gameSignalrService.playerStateUpdated$.pipe(
      map(player => PlayerActions.remotePlayerUpdated({ player }))
    )
  );

  newPlayerRegistered$ = createEffect(() =>
    this.gameSignalrService.playerRegistered$.pipe(
      map(player => PlayerActions.remotePlayerAdded({ player }))
    )
  );

  playerDisconnected$ = createEffect(() =>
    this.gameSignalrService.playerDisconnected$.pipe(
      map(sessionId => PlayerActions.remotePlayerRemoved({ sessionId }))
    )
  );

  syncInitialState$ = createEffect(() =>
    this.gameSignalrService.currentPlayers$.pipe(
      map(players => PlayerActions.remotePlayersAdded({ players }))
    )
  );
}
