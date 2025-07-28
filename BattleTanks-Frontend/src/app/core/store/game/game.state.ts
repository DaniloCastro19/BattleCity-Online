import {EntityState, createEntityAdapter } from '@ngrx/entity';
import { Player } from '../../models/player.model';
import { ChatMessage } from '../../models/chat-message.model';

export interface GameState extends EntityState<Player> {
  players: {[name:string]: Player};
  joined: boolean;
  chatMessages: ChatMessage[];
}

export const gameAdapter = createEntityAdapter<Player>({
  selectId: player => player.username,
});

export const initialGameState: GameState = gameAdapter.getInitialState({
  players: {},
  joined: false,
  chatMessages:[],
});
