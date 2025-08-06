import { Room } from "./room-model";

export interface PaginatedRoomResponse {
    rooms: Room[];
    currenPage: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
}
