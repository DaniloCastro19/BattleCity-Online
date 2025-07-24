import { Player } from "../../models/player.model";

export interface PlayerState{
    currentPlayer: Player | null;
    remotePlayers: { [sessionId: string]: Player };
    loading: boolean;
    error: string | null;
}

export const initialPlayerState: PlayerState = {
    currentPlayer: null,
    remotePlayers: {},
    loading: false,
    error: null
};
