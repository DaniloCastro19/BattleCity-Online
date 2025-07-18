import { ApplicationConfig, provideExperimentalZonelessChangeDetection, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { playerReducer } from './core/store/player/player.reducer';
import { PlayerEffects } from './core/store/player/player.effects';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore({players: playerReducer}),
    provideEffects([PlayerEffects]),
    provideExperimentalZonelessChangeDetection(),
    provideRouter(routes)
  ]
};
