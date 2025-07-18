import { computed, signal } from "@angular/core";

export const isLoggedIn = signal(false);
export const userRole = signal<'user' |'admin' | null>(null);
export const canAccessSettings = computed(() => isLoggedIn() && userRole() == 'admin');
