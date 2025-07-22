import { Routes } from '@angular/router';
import { GameCanvasComponent } from './components/game-canvas/game-canvas.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'lobby',
        pathMatch: 'full'
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/waiting-room/waiting-room.component').then(c => c.WaitingRoomComponent)
    },
    {
        path: 'game',
        component: GameCanvasComponent
    }
];
