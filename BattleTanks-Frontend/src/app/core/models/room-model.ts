import { PlayerInfo } from "./player.model";

export interface Room {
    roomId:string;
    name:string;
    hostName:string;
    hostId: string;
    maxPlayers:number;
    currentPlayers:number;
    status: string;
    players: PlayerInfo[];

}

export interface CreateRoom{
    name:string;
    maxPlayers:number;
}
