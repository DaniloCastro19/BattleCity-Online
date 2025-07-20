import { GameState, initialGameState } from "./game/game.state";
import { initialPlayerState, PlayerState } from "./player/player.state";

export interface AppState {
    players: PlayerState,
    game: GameState
}

export const initialAppState: AppState = {
    players: initialPlayerState,
    game: initialGameState
}
