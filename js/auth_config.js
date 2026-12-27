/**
 * Public frontend authentication configuration for MindFlux (safe for static hosting).
 * Supports Supabase Auth (URL + public Anon Key), Firebase Auth, or Google OAuth Client ID.
 * Public client identifiers/anon keys are designed for frontend apps — never put service-role secrets here.
 */
(function (global) {
  'use strict';

  global.MINDFLUX_PUBLIC_AUTH_CONFIG = {
    // 1. Supabase Authentication (Recommended)
    supabaseUrl: '',
    supabaseAnonKey: '',

    // 2. Firebase Authentication (Alternative)
    firebaseApiKey: 'AIzaSyAoI-sLIh4uSQZPmHd2u84GhkNlc9d58X8',
    firebaseAuthDomain: 'mindflux-1dbe1.firebaseapp.com',
    firebaseDbUrl: '',

    // 3. Direct Google Identity Services OAuth Web Client ID
    googleClientId: '',
  };
})(window);
