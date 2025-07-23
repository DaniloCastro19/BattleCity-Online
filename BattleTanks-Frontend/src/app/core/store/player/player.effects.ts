import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PlayerSignalrService } from '../../services/signalR/player-signalr.service';
import {fromEventPattern, map, catchError, mergeMap, of, from, tap} from 'rxjs';
import * as PlayerActions from './player.actions';

@Injectable()
export class PlayerEffects {
    private actions$ = inject(Actions);
    private playerSignalrService = inject(PlayerSignalrService);


    // TODO
    // createPlayer$ = createEffect(() => 
    //     this.actions$.pipe(
    //         ofType(PlayerActions.createPlayerRequest),
    //         mergeMap
    //     )
    // )

    connectSignalR$ = createEffect(() =>
        this.actions$.pipe(
            ofType(connectSignalR),
            mergeMap(() => from(this.playerSignalrService.connect())),
            map(() => ({type: '[Player] Connection Succes'})),
            catchError(error => of({
                type: '[Player] Connection Error',
                error
            }))
        )
    );

    receiveStatus$ = createEffect(() =>
        fromEventPattern<[string, number, number, number]>(
            handler => this.playerSignalrService.getHubConnection()
            .on('ReceivePlayerStatus', handler),
            handler => this.playerSignalrService.getHubConnection()
            .off('ReceivePlayerStatus', handler)
        ).pipe(
            map(([name,health,x,y]) => playerStatusReceived({name, health, x, y}))
        ,
        catchError(error => of({
                type: '[Player] Connection Error',
                error
            }))
        )
    );

    logPlayerStatus$ = createEffect(
        () => this.actions$.pipe(
            ofType(playerStatusReceived),
            tap(action => console.log('[Player] player status received', action))
        ),{ dispatch: false }
    );

    sendStatus$ = createEffect(() =>
        this.actions$.pipe(
            ofType(sendplayerStatus),
            mergeMap(action =>
                from(this.playerSignalrService.sendPlayerStatus(
                    action.name,
                    action.health,
                    action.x,
                    action.y,
                ))
                .pipe(
                    map(() => ({type: '[Player] Send Success'})),
                    catchError(error => of({
                    type: '[Player] Connection Error',
                    error
                    }))
                )
            )
        ),{ dispatch: false }
    );

}
