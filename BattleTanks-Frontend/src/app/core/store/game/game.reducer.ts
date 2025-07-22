import { createReducer, on } from "@ngrx/store";
import * as GameActions from './game.actions';
import { gameAdapter, initialGameState } from "./game.state";

export const gameReducer = createReducer(
    initialGameState,
    on(GameActions.addPlayer, (state, {player}) => 
        gameAdapter.addOne(player, {...state})
    ),
    on(GameActions.updatePlayers, (state, {players}) => 
        gameAdapter.setAll(players, {...state})
    ),
    on(GameActions.removePlayer, (state, {name}) => 
        gameAdapter.removeOne(name, {...state})
    ),
    on(GameActions.clearGame, state => 
        gameAdapter.removeAll({...state})
    ),
    on(GameActions.joinGame, state => 
        ({...state})
    ),
    on(GameActions.joinGameSuccess, (state,{player}) =>
        gameAdapter.addOne(player, {...state, joined:true})
    ),
    on(GameActions.sendChatMessage, state => state
    ),
    on(GameActions.chatMessageReceived, (state, {name, message}) => 
        ({...state, chatMessages: [...state.chatMessages, {name,message}]})
    )
);
