import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {fromEventPattern, map, catchError, mergeMap, of, from, tap} from 'rxjs';
import * as GameActions from './game.actions';
import { GameSignalRService } from '../../services/signalR/game-signal-r.service';
import { Player } from '../../models/player.model';


@Injectable()
export class GameEffects {
    private actions$ = inject(Actions);
    private gameSignalrService = inject(GameSignalRService);

    connectGameHub$ = createEffect(() =>
        this.actions$.pipe(
            ofType(GameActions.connectToGameHub),
            mergeMap(() => from(this.gameSignalrService.connect())),
            map(() => ({type: '[Game] Connection Success'})),
            catchError(error => of({
                type: '[Game] Connection Error',
                error
            }))
        ),
    );

    // joinGame$ = createEffect(
    //     () => this.actions$.pipe(
    //         ofType(GameActions.joinGame),
    //         mergeMap(({name}) => from(this.gameSignalrService.joinGame(name))
    //         .pipe(
    //             map(() => GameActions.joinGameSuccess({player: {name, health:100, x:0, y:0}}))
    //             )
    //         )
    //     )
    // );

    // sendChat$ = createEffect(() =>
    //     this.actions$.pipe(
    //         ofType(GameActions.sendChatMessage),
    //         tap(actions => this.gameSignalrService.sendChatMessage(actions.name, actions.message))
    //     ),{ dispatch: false}
    // );

    // playersUpdated$ = createEffect(() =>
    //     this.gameSignalrService.players$.pipe(
    //         map(players => players.map(name => ({
    //             name,
    //             health:100,
    //             x:0,
    //             y:0
    //         } as Player))),
    //         map(players => GameActions.updatePlayers({players}))
    //     )
    // );

    // receiveChat$ = createEffect(() =>
    //     fromEventPattern<{name:string; message:string}>(
    //         handler => this.gameSignalrService.chats$.subscribe(handler),
    //         () => {}
    //     ).pipe(
    //         map(({name, message}) => GameActions.chatMessageReceived({name, message}))
    //     )
    // );
}
