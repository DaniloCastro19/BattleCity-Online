import { signalStore, withState, withMethods, patchState, withComputed } from "@ngrx/signals";
import { computed } from "@angular/core";
import { Room } from "../../models/room-model";
import { PaginatedRoomResponse } from "../../models/pagination.models";


interface LobbyState {
    rooms: Room[];
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    loading: boolean;
}

const initialState: LobbyState = {
    rooms: [],
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
    loading: false
}

export const LobbyStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),

    withComputed(({rooms, currentPage, pageSize, totalCount, totalPages, loading}) => ({
        roomsCount: computed(() => rooms.length),
        hasNextPage: computed(() => currentPage() < totalPages()),
        hasPrevPage: computed(() => currentPage() > 1),
        paginationInfo: computed(() => `Page ${currentPage()} of ${totalPages()} (${totalCount()} rooms total)`)
    })),
    withMethods((store) => ({
        setRooms(response: PaginatedRoomResponse){
            patchState(store, {
                rooms: response.rooms,
                totalCount: response.totalCount,
                totalPages: response.totalPages,
                loading: false,
            })
        },

        setPage(page: number){
            patchState(store, {currentPage: page})
        },

        setPageSize(pageSize: number){
            patchState(store, {pageSize})
        },


        setLoading(loading: boolean){
            patchState(store, { loading })
        },
        
        updateRoom(updatedRoom: Room){
            const currentRooms = store.rooms();
            const updatedRooms = currentRooms.map(room => 
                room.roomId === updatedRoom.roomId ? updatedRoom : room
            );
            patchState(store, { rooms: updatedRooms });
        },

        removeRoom(roomId: string) {
            const currentRooms = store.rooms();
            const filteredRooms = currentRooms.filter(room => room.roomId !== roomId);
            patchState(store, { rooms: filteredRooms });
        },

        clearRooms() {
            patchState(store, { rooms: [], totalCount: 0, totalPages: 0 });
        }

    }))

);