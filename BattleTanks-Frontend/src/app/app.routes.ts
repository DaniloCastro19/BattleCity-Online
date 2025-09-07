import { Routes } from '@angular/router';
import { GameCanvasComponent } from './components/game-canvas/game-canvas.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { ChatComponent } from './components/chat/chat.component';
import { authGuard } from './core/guards/auth.guard';
import { UnauthorizedComponent } from './shared/components/unauthorized/unauthorized.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/lobby/lobby.component').then(c => c.LobbyComponent),
        canActivate: [authGuard]
    },
    {
        path: 'room/:id',
        loadComponent: () => import('./components/waiting-room/waiting-room.component').then(c => c.WaitingRoomComponent),
        canActivate: [authGuard]
    },

    {
        path: 'game/:id',
        component: GameCanvasComponent,
        canActivate: [authGuard]
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'chat',
        component: ChatComponent,
        canActivate: [authGuard]
    },
    {
        path: 'unauthorized',
        component: UnauthorizedComponent,
    }
];
