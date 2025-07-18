import { createSelector } from "@ngrx/store"
import { PlayerState } from "./player.state"
import { AppState } from "../app.state"

export const selectPlayerState = (state: AppState) => state.players;

export const selectAllPlayers = createSelector(
  selectPlayerState,
  (state: PlayerState) => Object.values(state.players)
);
