import { Player } from "../../models/player.model";

export interface PlayerState{
    players: {[name:string]: Player};
}

export const initialPlayerState: PlayerState = {
    players: {}
};
