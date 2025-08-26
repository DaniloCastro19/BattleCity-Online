import { signalStore, withState, withMethods, patchState, withComputed } from "@ngrx/signals";
import { Player, PlayerStatus } from "../../models/player.model";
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
    withMethods((store) => ({

        setCurrentPlayerId(sessionId:string){
            patchState(store, { currentPlayerId: sessionId});
        },
        addPlayer(player: Player) {
            patchState(store, state => ({
                players: [...state.players, player]
            }));
        },

        setPlayers(players: Player[]) {
            patchState(store, { players });
        },

        // updatePlayerState(update: Partial<Player>){
        //     const current = store.currentPlayer();
        //     if (!current) return;
        //     const updatedPlayer = {...current, ...update};
        //     patchState(store, state => ({
        //         players: state.players.map(player =>
        //             player.sessionId === updatedPlayer.sessionId ? updatedPlayer : player
        //         )
        //     }));
        //     console.log("Player Updated: ", store.currentPlayer());
        //     return gameHub.updatePlayerState(updatedPlayer);
        // },
        updatePlayer(updatedPlayer: Player) {
            patchState(store, state => ({
                players: state.players.map(player =>
                    player.sessionId === updatedPlayer.sessionId ? updatedPlayer : player
                )
            }));
        },
        addBullet(data: { sessionId: string; bullet: any }) {
            patchState(store, state => ({
                bullets: [...state.bullets, data]
            }));
        },
        removeBullet(index: number) {
            patchState(store, state => ({
                bullets: state.bullets.filter((_, i) => i !== index)
            }));
        },
        addCollision(collision: { shooterId: string; targetId: string }) {
            patchState(store, state => ({
                collisions: [...state.collisions, collision]
            }));
        },
        removePlayer(sessionId: string) {
            patchState(store, state => ({
                players: state.players.filter(player => player.sessionId !== sessionId)
            }));
        },
        playerShoot(bullet: any){
            const sessionId = store.currentPlayerId();

            patchState(store, state => ({
                bullets: [...state.bullets, {sessionId, bullet}]
            }));
            console.log("Shooting bullet");
            
        },
        
        clearBullets() {
            patchState(store, { bullets: [] });
        },

        processCollision(shooterId: string, targetId: string) {
            const targetPlayer = store.players().find(p => p.sessionId === targetId);
            let status:PlayerStatus = targetPlayer!.hearts <= 1 ? 'Dead' : 'Injured';
            if (targetPlayer) {
                const updatedPlayer = {
                    ...targetPlayer,
                    hearts: Math.max(0, targetPlayer.hearts - 1),
                    status: status
                };
                this.updatePlayer(updatedPlayer);
                
                const shooter = store.players().find(p => p.sessionId === shooterId);
                if (shooter) {
                    this.updatePlayer({
                        ...shooter,
                        score: shooter.score + 100
                    });
                }
            }
        },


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