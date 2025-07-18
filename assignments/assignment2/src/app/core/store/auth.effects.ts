import { effect } from "@angular/core";
import { Router } from "@angular/router";
import { isLoggedIn } from "./auth.state";

export function authEffects(router:Router){
    effect(() => {
        if (isLoggedIn()){
            router.navigateByUrl('/dashboard')
        }
    })
}
