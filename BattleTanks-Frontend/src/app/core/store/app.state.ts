import { initialPlayerState, PlayerState } from "./player/player.state";

export interface AppState {
    players: PlayerState;
}

export const initialAppState: AppState = {
    players: initialPlayerState
}
