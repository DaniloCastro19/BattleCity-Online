import { createAction, props } from "@ngrx/store";
import { Player, PlayerDirection, PlayerPosition, PlayerStatus} from "../../models/player.model";

export const createPlayerRequest = createAction(
    '[Player] Create Request',
    props<{ userId: string}>()
);

export const createPlayerSuccess = createAction(
    '[Player] Create Success',
    props<{player: Player}>()
);
export const createPlayerFailure = createAction(
    '[Player] Create Failure',
    props<{error: string}>()
);

// Tank Updates
export const updatePlayerPosition = createAction(
    '[Player] Update Position',
    props<{ position: PlayerPosition }>()
);

export const updatePlayerDirection = createAction(
    '[Player] Update Direction',
    props<{ direction: PlayerDirection }>()
);

export const updatePlayerHealth = createAction(
    '[Player] Update Player Health',
    props<{ health: number }>()
);

export const updatePlayerScore = createAction(
    '[Player] Update Score',
    props<{ score: number }>()
);

export const updatePlayerAmmo = createAction(
    '[Player] Update Ammo',
    props<{ ammo: number }>()
);
export const incrementScore = createAction(
    '[Player] Increment Score',
    props<{ points: number }>()
);

export const updatePlayerStatus = createAction(
    '[Player] Update Status',
    props<{ status: PlayerStatus}>()
);

export const remotePlayerUpdated = createAction(
  '[Player] Remote Player Updated',
  props<{ player: Player }>()
);

export const remotePlayerAdded = createAction(
  '[Player] Remote Player Added',
  props<{ player: Player }>()
);

export const remotePlayerRemoved = createAction(
  '[Player] Remote Player Removed',
  props<{ sessionId: string }>()
);

export const remotePlayersAdded = createAction(
  '[Player] Remote Players Added',
  props<{ players: Player[] }>()
);

// Acción para impacto de bala
export const bulletHitPlayer = createAction(
  '[Player] Bullet Hit Player',
  props<{ targetSessionId: string }>()
);

// Other actions
export const playerShoot = createAction('[Player] Shoot');

export const resetPlayer = createAction('[Player] Restet');

export const syncPlayerState = createAction('[Player] Sync State');
