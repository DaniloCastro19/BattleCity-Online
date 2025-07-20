import { ApplicationConfig, provideExperimentalZonelessChangeDetection, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { playerReducer } from './core/store/player/player.reducer';
import { PlayerEffects } from './core/store/player/player.effects';
import { routes } from './app.routes';
import { GameEffects } from './core/store/game/game.effects';
import { gameReducer } from './core/store/game/game.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore({players: playerReducer, game: gameReducer}),
    provideEffects([PlayerEffects, GameEffects]),
    provideExperimentalZonelessChangeDetection(),
    provideRouter(routes)
  ]
};
