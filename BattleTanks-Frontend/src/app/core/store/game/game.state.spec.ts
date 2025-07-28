import { gameReducer} from "./game.reducer";
import { initialGameState } from "./game.state"; 
import * as GameActions from './game.actions'
import { Player } from "../../models/player.model";
import { gameAdapter } from "./game.state";


// TODO: Test refactor

// describe('Game reducer', () => {
//     const player1: Player = {name: 'Player1', health: 100, x:0, y:0};
//     const player2: Player = {name: 'Player2', health: 100, x:0, y:0};
    
//     it('Should add a player', () => {
//         const action = GameActions.addPlayer({player: player1});
//         const state = gameReducer(initialGameState, action);
//         expect(state.entities[player1.name]).toEqual(player1);
//         expect(state.ids).toContain(player1.name);
//     });

//     it('Should update a player list', () => {
//         let state = gameReducer(
//             initialGameState,
//             GameActions.addPlayer({player: player1})
//         );

//         const updatedPlayers = [
//             {...player1, x:5, y:5},
//             player2
//         ];
        
//         state = gameReducer(
//             initialGameState,
//             GameActions.updatePlayers({players: updatedPlayers})
//         );
//         expect(state.ids.length).toBe(2);
//         expect(state.entities[player1.name]?.x).toBe(5);
//         expect(state.entities[player2.name]).toEqual(player2);
//     });

//     it('should remove a player', () => {
//         let state = gameAdapter.addMany(
//             [player1,player2],
//             initialGameState
//         );

//         const action = GameActions.removePlayer({name: player1.name});
//         state = gameReducer(state, action);

//         expect(state.ids.length).toBe(1);
//         expect(state.entities[player1.name]).toBeUndefined();
//         expect(state.entities[player2.name]).toBeDefined();
//     });
// });
