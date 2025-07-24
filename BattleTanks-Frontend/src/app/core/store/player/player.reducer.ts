import { createReducer, on } from "@ngrx/store";
import { initialPlayerState, PlayerState } from "./player.state";
import * as PlayerActions from "./player.actions";
import { Player, PlayerStatus } from "../../models/player.model";

export const playerReducer = createReducer(
    initialPlayerState,

    // Player Creation
    on(PlayerActions.createPlayerRequest, (state) => ({
        ...state,
        loading: true,
        error: null
    })),
    on(PlayerActions.createPlayerSuccess, (state, {player}) => ({
        ...state,
        currentPlayer: player,
        loading: true,
    })),

    on(PlayerActions.createPlayerFailure, (state, {error}) => ({
        ...state,
        loading: false,
        error
    })),

    // Updates
    on(PlayerActions.updatePlayerPosition, (state, {position}) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                position
            }: null
        })),

    on(PlayerActions.updatePlayerDirection, (state, {direction}) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                direction
            }: null
        })),
    on(PlayerActions.updatePlayerHealth, (state, {health}) => {
            const newStatus:PlayerStatus = health <= 0 ? 'dead':  health < 50 ? 'injured': 'alive';

            return {
                ...state,
                currentPlayer: state.currentPlayer ? {
                    ...state.currentPlayer,
                    health: Math.max(0,health),
                    status: newStatus
                } : null
            };
        }),
    on(PlayerActions.updatePlayerScore, (state, {score}) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                score: state.currentPlayer.score + score
            } : null
        })),
    on(PlayerActions.updatePlayerAmmo, (state, { ammo }) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                ammo
            } : null
        })),
    on(PlayerActions.updatePlayerStatus, (state, { status }) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                status
            } : null
        })),
    on(PlayerActions.remotePlayerAdded, (state, { player }) => {
    return {
      ...state,
      remotePlayers: {
        ...state.remotePlayers,
        [player.sessionId]: player
      }
    };
  }),
  
  on(PlayerActions.remotePlayerUpdated, (state, { player }) => {
    return {
      ...state,
      remotePlayers: {
        ...state.remotePlayers,
        [player.sessionId]: player
      }
    };
  }),
  
  on(PlayerActions.remotePlayerRemoved, (state, { sessionId }) => {
    const { [sessionId]: removed, ...remainingPlayers } = state.remotePlayers;
    return {
      ...state,
      remotePlayers: remainingPlayers
    };
  }),
  // En player.reducer.ts
  on(PlayerActions.incrementScore, (state, { points }) => {
  if (!state.currentPlayer) return state;
  
    return {
      ...state,
      currentPlayer: {
        ...state.currentPlayer,
        score: state.currentPlayer.score + points
      }
    };
  }),
  
  on(PlayerActions.remotePlayersAdded, (state, { players }) => {
    const remotePlayers = players.reduce((acc, player) => {
      acc[player.sessionId] = player;
      return acc;
    }, {} as Record<string, Player>);
    
    return {
      ...state,
      remotePlayers
    };
  }),
    // Other actions
    on(PlayerActions.playerShoot, (state) => ({
            ...state,
            currentPlayer: state.currentPlayer ? {
                ...state.currentPlayer,
                ammo: Math.max(0, state.currentPlayer.ammo - 1)
            } : null
        })),
    on(PlayerActions.resetPlayer, () => initialPlayerState)
);
