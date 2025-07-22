import { createAction, props } from "@ngrx/store";

export const connectSignalR = createAction('[Player] Connected to SignalR');
export const playerStatusReceived = createAction(
    '[Player] Status Received',
    props<{name: string; health: number; x:number; y:number}>()
);

export const sendplayerStatus= createAction(
    '[Player] Connected to SignalR',
    props<{name:string; health:number; x:number; y:number}>()
);
