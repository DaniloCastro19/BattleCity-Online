export interface PlayerPosition {
    x:number;
    y:number;
}
export type PlayerDirection = 'up'|'down'|'left'|'right';
export type PlayerStatus = 'alive' | 'injured' |'dead';

export interface Player {
    userId: string;
    sessionId:string;
    health: number;
    position: PlayerPosition
    ammo:number;
    direction:PlayerDirection;
    score:number;
    status: PlayerStatus;
    color: string;
}
