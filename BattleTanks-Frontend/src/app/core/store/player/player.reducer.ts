import { createReducer, on } from "@ngrx/store";
import { initialPlayerState, PlayerState } from "./player.state";
import { playerStatusReceived } from "./player.actions";

export const playerReducer = createReducer(
    initialPlayerState,
    on(playerStatusReceived, (state, {name, health, x, y}) => ({
        ...state,
        players: {
            ...state.players,
            [name]: {name, health, x, y}
        }
    }))
);
