import { Player } from "../../models/player.model";

export interface PlayerState{
    currentPlayer: Player | null;
    loading: boolean;
    error: string | null;
}

export const initialPlayerState: PlayerState = {
    currentPlayer: null,
    loading: false,
    error: null
};
