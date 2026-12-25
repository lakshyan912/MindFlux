/**
 * Public frontend authentication configuration for MindFlux (safe for static hosting).
 * Paste your Google Cloud Web OAuth Client ID or Firebase Web App config here so every
 * visitor on https://lakshyan912.github.io/ gets 1-click real Google Sign-In.
 * (Client IDs and Firebase Web API keys are public client identifiers — never put private secrets here.)
 */
(function (global) {
  'use strict';

  global.MINDFLUX_PUBLIC_AUTH_CONFIG = {
    googleClientId: '',
    firebaseApiKey: '',
    firebaseAuthDomain: '',
    firebaseDbUrl: '',
  };
})(window);
