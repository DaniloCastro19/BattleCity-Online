import { GameState, initialGameState } from "./game/game.state";
import { initialPlayerState } from "./player/player.state";

export interface AppState {
    game: GameState
}

export const initialAppState: AppState = {
    game: initialGameState
}
