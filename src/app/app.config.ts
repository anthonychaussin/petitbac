import { ApplicationConfig, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { GameEffects } from './state/game/game.effects';
import { gameReducer } from './state/game/game.reducer';
import { PlayerEffects } from './state/player/player.effects';
import { playerReducer } from './state/player/player.reducer';
import { TurnEffects } from './state/turn/turn.effects';
import { turnReducer } from './state/turn/turn.reducer';
import './firebase';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideIonicAngular({}),
    provideStore({
      game: gameReducer,
      players: playerReducer,
      turn: turnReducer,
    }),
    provideEffects([GameEffects, PlayerEffects, TurnEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
