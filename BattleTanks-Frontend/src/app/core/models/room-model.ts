export interface Room {
    id:string;
    name:string;
    hostId:string;
    maxPlayers:number;
    currentPlayer:number;
    status: string;
}
