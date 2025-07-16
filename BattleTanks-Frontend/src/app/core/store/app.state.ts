import { initialPlayerState, PlayerState } from "./player.state";

export interface AppState {
    players: PlayerState;
}

export const initialAppState: AppState = {
    players: initialPlayerState
}
