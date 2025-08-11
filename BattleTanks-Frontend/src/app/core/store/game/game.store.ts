import { signalStore, withState, withMethods, patchState, withComputed } from "@ngrx/signals";
import { Player } from "../../models/player.model";
import {inject} from '@angular/core';
import { GameHubService } from "../../services/hubs/game-hub.service";
import { computed } from "@angular/core";
import { PlayerHubService } from "../../services/hubs/player-hub.service";

interface GameState {
    players:Player[];
    bullets: {sessionId: string, bullet: any}[];
    collisions: {shooterId: string, targetId: string}[];
    currentPlayerId: string;
}

const initialState: GameState = {
    players: [],
    bullets: [],
    collisions: [],
    currentPlayerId: ""
}


export const GameStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed( ({players, currentPlayerId}) => ({
        currentPlayer: computed(() => players().find(player => player.sessionId === currentPlayerId())),
        alivePlayers: computed(() => players().filter(player => player.status !== 'Dead')),
    })),
    withMethods((store, gameHub = inject(GameHubService)) => ({
       async connect() {
            try{
                await gameHub.connect();
            }catch (error){
                console.error('Error connecting GameHub: ', error);
            }
        },

        registerPlayer(player: Player){
            patchState(store, { currentPlayerId: player.sessionId});
            return gameHub.registerPlayer(player);
        },

        updatePlayerState(update: Partial<Player>){
            const current = store.currentPlayer();
            if (!current) return;
            const updatedPlayer = {...current, ...update};
            patchState(store, state => ({
                players: state.players.map(player =>
                    player.sessionId === updatedPlayer.sessionId ? updatedPlayer : player
                )
            }));
            console.log("Player Updated: ", store.currentPlayer());
            return gameHub.updatePlayerState(updatedPlayer);
        },

        playerShoot(bullet: any){
            const sessionId = store.currentPlayerId();

            patchState(store, state => ({
                bullets: [...state.bullets, {sessionId, bullet}]
            }));
            console.log("Shooting bullet");
            return gameHub.playerShoot(sessionId, bullet);
            
        },

        initializeHubListeners(){
            gameHub.playerRegistered$.subscribe(player => {
                patchState(store, state => ({
                    players: [...state.players, player]
                }));
            });

            gameHub.playerStateUpdated$.subscribe(updatedPlayer => {
                patchState(store, state => ({
                    players: state.players.map(player =>
                        player.sessionId === updatedPlayer.sessionId ? updatedPlayer: player
                    )
                }));
            });

            gameHub.bulletFired$.subscribe(data => {
                patchState(store, state => ({
                    bullets: [...state.bullets, data]
                }));
            });

            gameHub.currentPlayers$.subscribe(players => {
                patchState(store, {players});
            });
        }

    }))
);


//      TODO:
        // reportCollision(targetSessionId:string){
        //     const shooterId = store.currentPlayerId();
        //     if (!shooterId) return;
            
        //     patchState(store, state => ({
        //         collisions: [...state.collisions, {shooterId, targetSessionId}]
        //     }));
        // }