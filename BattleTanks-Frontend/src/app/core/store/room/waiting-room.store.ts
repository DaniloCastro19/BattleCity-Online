import { signalStore, withState, withMethods, patchState, withComputed } from "@ngrx/signals";
import { computed } from "@angular/core";
import { Room } from "../../models/room-model";

interface WaitingRoomState {
    userId: string,
    roomDetails: Room | null;
}

const initialState: WaitingRoomState = {
    userId: "",
    roomDetails: null
}

export const WaitingRoomStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),

    withComputed(({roomDetails, userId}) => ({
        
        isHost: computed(() => roomDetails()?.hostId === userId()),
        canStartGame: computed(() =>
            roomDetails()?.hostId === userId() &&
            roomDetails()?.status === 'Waiting')
    })),
    withMethods((store) => ({
        updateRoomDetails(roomDetails: Room) {
            patchState(store, {roomDetails})
        },

        setUserId(userId: string) {
            patchState(store, {userId: userId})
        }
    }))

);
