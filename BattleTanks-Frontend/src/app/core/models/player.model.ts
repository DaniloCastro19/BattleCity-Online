export interface PlayerPosition {
    x:number;
    y:number;
}
export type PlayerDirection = 'up'|'down'|'left'|'right';
export type PlayerStatus = 'Alive' | 'Injured' |'Dead';

export interface Player {
    sessionId: string;
    username: string;
    hearts: number;
    position: PlayerPosition
    ammo:number;
    direction:PlayerDirection;
    score:number;
    status: PlayerStatus;
}

export interface PlayerInfo {
  userId: string;
  username: string;
  isHost: boolean;
}
