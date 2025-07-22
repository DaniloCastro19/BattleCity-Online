import { playerReducer } from "./player.reducer";
import { initialPlayerState } from "./player.state";
import { playerStatusReceived } from "./player.actions";


it('Should add or update player on playerStatusReceived', () => {
    const action = playerStatusReceived({
        name: 'Jhon',
        health: 80,
        x:50,
        y:56
    });

    const newState = playerReducer(initialPlayerState, action);
    expect(newState.players).toEqual({
        Jhon:{
            name: 'Jhon',
            health: 80,
            x:50,
            y:56
        }
    });
});
