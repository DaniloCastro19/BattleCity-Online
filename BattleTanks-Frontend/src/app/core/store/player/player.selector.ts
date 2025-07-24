import { createSelector } from "@ngrx/store"
import { PlayerState } from "./player.state"
import { AppState } from "../app.state"

export const selectPlayerState = (state: AppState) => state.player;
export const selectCurrentPlayer = createSelector(
  selectPlayerState,
  (state) => state.currentPlayer
);

export const selectPlayerLoading = createSelector(
  selectPlayerState,
  (state) => state.loading
);
export const selectPlayerSessionId = createSelector(
  selectPlayerState,
  (state) => state.currentPlayer?.sessionId
);
export const selectPlayerError = createSelector(
  selectPlayerState,
  (state) => state.error
);

export const selectPlayerHealth = createSelector(
  selectCurrentPlayer,
  (player) => player?.health || 0
);

export const selectPlayerScore= createSelector(
  selectCurrentPlayer,
  (player) => player?.score || 0
);

export const selectPlayerAmmo = createSelector(
  selectCurrentPlayer,
  (player) => player?.ammo|| 0
);

export const selectPlayerDirection = createSelector(
  selectCurrentPlayer,
  (player) => player?.direction || 'up'
);

export const selectPlayerPosition = createSelector(
  selectCurrentPlayer,
  (player) => player?.position || {x:50, y:50}
);


export const selectPlayerStatus = createSelector(
  selectCurrentPlayer,
  (player) => player?.status || 'alive'
);

