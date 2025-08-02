export interface Room {
    id:string;
    name:string;
    hostName:string;
    maxPlayers:number;
    currentPlayers:number;
    status: string;
}

export interface CreateRoom{
    name:string;
    maxPlayers:number;
    
}