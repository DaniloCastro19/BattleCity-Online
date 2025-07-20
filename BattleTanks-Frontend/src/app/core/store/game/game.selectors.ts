import { createFeatureSelector, createSelector } from "@ngrx/store";
import { gameAdapter, GameState } from "./game.state";
import { AppState } from "../app.state";

export const selectGameState = (state: AppState) => state.game; 
export const selectGameJoined = createSelector(
  selectGameState,
  (state: GameState) => state.joined
);

const {selectAll} = gameAdapter.getSelectors();
export const selectAllGamePlayers = createSelector(
  selectGameState,
  selectAll
);
