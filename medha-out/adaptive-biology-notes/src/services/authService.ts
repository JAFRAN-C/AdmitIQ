import { PROTOTYPE_FALLBACK_USER } from '../data/prototypeFallback';
import type { AuthenticatedStudentUser } from '../types/adaptiveNotes';
import type { AuthSessionProvider } from './supabaseContracts';

declare global {
  interface Window {
    __ADMITIQ_AUTH_USER__?: AuthenticatedStudentUser;
  }
}

/**
 * Auth session provider structured for drop-in replacement with
 * `supabase.auth.getUser()` and `supabase.auth.onAuthStateChange(...)`.
 */
export const authService: AuthSessionProvider = {
  async getCurrentUser() {
    if (typeof window !== 'undefined' && window.__ADMITIQ_AUTH_USER__) {
      return window.__ADMITIQ_AUTH_USER__;
    }
    return PROTOTYPE_FALLBACK_USER;
  },

  onAuthStateChange(callback) {
    // Future Supabase hook:
    // const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { ... });
    // return () => subscription.unsubscribe();
    let active = true;
    this.getCurrentUser().then((user) => {
      if (active) callback(user);
    });
    return () => {
      active = false;
    };
  },
};
