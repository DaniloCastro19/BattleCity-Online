import { createAction, props } from "@ngrx/store";
import { Player } from "../../models/player.model";


export const addPlayer = createAction('[Game] Add', props<{player: Player}>());
export const updatePlayers = createAction('[Game] Update', props<{players: Player[]}>());
export const removePlayer = createAction('[Game] Remove', props<{name: string}>());
export const joinGame = createAction('[Game] Join Game', props<{name: string}>());
export const joinGameSuccess = createAction('[Game] Join Success', props<{player: Player}>());
export const sendChatMessage = createAction('[Game] Send Chat', props<{name: string; message:string}>());
export const chatMessageReceived = createAction('[Game] Chat received', props<{name: string; message:string}>());
export const clearGame= createAction('[Game] Clear Game');
export const connectToGameHub= createAction('[Game] connect');
