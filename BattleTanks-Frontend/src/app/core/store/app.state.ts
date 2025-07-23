import { GameState, initialGameState } from "./game/game.state";
import { initialPlayerState, PlayerState } from "./player/player.state";

export interface AppState {
    player: PlayerState,
    game: GameState
}

export const initialAppState: AppState = {
    player: initialPlayerState,
    game: initialGameState
}
