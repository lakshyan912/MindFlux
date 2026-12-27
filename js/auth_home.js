/**
 * MINDFLUX LOGIN PAGE, SUPABASE / FIREBASE / GOOGLE AUTH & PROTECTED DASHBOARD GUARD
 * - Supports Supabase Auth (`signInWithOAuth({ provider: 'google' })`, Email/Password, Sign Up)
 * - Supports Firebase Auth (`signInWithPopup(GoogleAuthProvider)`, Email/Password, Sign Up)
 * - Supports direct Google Identity Services (GIS OAuth2 + official `renderButton` JWT flow)
 * - Protects `#workPageView` (`#/dashboard`): unauthenticated visits redirect back to `#/login`
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'mindflux_auth_session_v1';
  const USERS_KEY = 'mindflux_local_users_v1';
  const SAVED_EMAILS_KEY = 'mindflux_remembered_emails_v1';

  const DEFAULT_QUICK_ACCOUNTS = [
    { name: 'Lakshyan', email: 'lakshyan@gmail.com', avatar: '🚀' },
    { name: 'Parnika', email: 'parnika@gmail.com', avatar: '🦄' },
  ];

  let firebaseLoaderPromise = null;
  let firebaseAuthInstance = null;
  let supabaseLoaderPromise = null;
  let supabaseClientInstance = null;

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function hashSecret(str) {
    try {
      if (global.crypto?.subtle) {
        const buf = new TextEncoder().encode(`mf_salt_${str}`);
        const digest = await global.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    let h = 0;
    for (let i = 0; i < str.length; i += 1) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return `fallback_${h}`;
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveSession(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    if (global.MindfluxCloud) {
      const cfg = global.MindfluxCloud.getCloudConfig();
      global.MindfluxCloud.saveCloudConfig({ ...cfg, memberName: user.name || cfg.memberName });
    }
  }

  function decodeJwtPayload(jwt) {
    try {
      const part = String(jwt || '').split('.')[1];
      if (!part) return null;
      const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '==='.slice((b64.length + 3) % 4);
      const bin = atob(padded);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function loadUsers() {
    try {
      const obj = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
      return obj && typeof obj === 'object' ? obj : {};
    } catch (_) {
      return {};
    }
  }

  function saveUsers(map) {
    localStorage.setItem(USERS_KEY, JSON.stringify(map));
  }

  function loadRememberedAccounts() {
    let saved = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_EMAILS_KEY) || '[]');
      if (Array.isArray(parsed)) saved = parsed;
    } catch (_) {}
    const merged = [];
    const seen = new Set();
    for (const item of [...saved, ...DEFAULT_QUICK_ACCOUNTS]) {
      const email = String(item?.email || '').trim().toLowerCase();
      if (!email || seen.has(email)) continue;
      seen.add(email);
      merged.push({
        name: String(item?.name || email.split('@')[0]).trim(),
        email,
        avatar: item?.avatar || '🔵',
      });
    }
    return merged;
  }

  function rememberAccount(acc) {
    const email = String(acc?.email || '').trim().toLowerCase();
    if (!email || email.endsWith('@mindflux.local')) return;
    let saved = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_EMAILS_KEY) || '[]');
      if (Array.isArray(parsed)) saved = parsed;
    } catch (_) {}
    const next = [
      {
        name: String(acc?.name || email.split('@')[0]).trim(),
        email,
        avatar: acc?.avatar || '🔵',
      },
      ...saved.filter((item) => String(item?.email || '').trim().toLowerCase() !== email),
    ].slice(0, 8);
    localStorage.setItem(SAVED_EMAILS_KEY, JSON.stringify(next));
  }

  function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  async function ensureSupabaseClient(cfg) {
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
    if (supabaseClientInstance) return supabaseClientInstance;
    if (!supabaseLoaderPromise) {
      supabaseLoaderPromise = (async () => {
        await loadExternalScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js');
        if (!global.supabase?.createClient) throw new Error('Supabase SDK unavailable');
        supabaseClientInstance = global.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
        return supabaseClientInstance;
      })();
    }
    return supabaseLoaderPromise;
  }

  async function ensureFirebaseAuth(cfg) {
    if (!cfg.firebaseApiKey || !cfg.firebaseAuthDomain) return null;
    if (firebaseAuthInstance) return firebaseAuthInstance;
    if (!firebaseLoaderPromise) {
      firebaseLoaderPromise = (async () => {
        await loadExternalScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
        await loadExternalScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
        if (!global.firebase) throw new Error('Firebase SDK unavailable');
        if (!global.firebase.apps.length) {
          global.firebase.initializeApp({
            apiKey: cfg.firebaseApiKey,
            authDomain: cfg.firebaseAuthDomain,
            databaseURL: cfg.firebaseDbUrl || undefined,
          });
        }
        firebaseAuthInstance = global.firebase.auth();
        return firebaseAuthInstance;
      })();
    }
    return firebaseLoaderPromise;
  }

  function initHomeAndAuth(onSessionChange) {
    const homeView = document.getElementById('homePageView');
    const workView = document.getElementById('workPageView');
    const fluxBotRoot = document.getElementById('fluxAgentRoot');
    const authCardHeading = document.getElementById('authCardHeading');
    const authTabs = document.querySelectorAll('[data-auth-tab]');
    const authForm = document.getElementById('homeAuthForm');
    const nameRow = document.getElementById('authNameRow');
    const nameInput = document.getElementById('authNameInput');
    const emailInput = document.getElementById('authEmailInput');
    const passInput = document.getElementById('authPasswordInput');
    const confirmRow = document.getElementById('authConfirmRow');
    const confirmInput = document.getElementById('authConfirmInput');
    const togglePassBtn = document.getElementById('authTogglePassBtn');
    const submitBtn = document.getElementById('authSubmitBtn');
    const errorBox = document.getElementById('authErrorBox');
    const googleBtn = document.getElementById('googleSignInBtn');
    const googleBtnText = document.getElementById('googleBtnText');
    const gisOfficialMount = document.getElementById('gisOfficialMount');
    const ytSignInBtn = document.getElementById('homeYtSignInBtn');
    const guestBtn = document.getElementById('guestExploreBtn');
    const forgotBtn = document.getElementById('authForgotBtn');
    const returnWorkBtn = document.getElementById('homeReturnWorkBtn');

    // Google / Email Account Confirmation Picker Modal elements
    const googleModal = document.getElementById('googleAccountModal');
    const googleModalClose = document.getElementById('closeGoogleModalBtn');
    const googleSavedAccountsList = document.getElementById('googleSavedAccountsList');
    const googleCustomForm = document.getElementById('googleCustomForm');
    const googleCustomName = document.getElementById('googleCustomName');
    const googleCustomEmail = document.getElementById('googleCustomEmail');
    const googlePickerErrorBox = document.getElementById('googlePickerErrorBox');

    // Topbar nav elements in Protected Dashboard
    const topUserLabel = document.getElementById('topUserBadge');
    const goHomeBtn = document.getElementById('goHomeBtn');
    const signOutBtn = document.getElementById('signOutBtn');

    // Interactive Home Demo Toy elements
    const demoChips = document.querySelectorAll('[data-home-demo]');
    const demoInput = document.getElementById('homeDemoInput');
    const demoRunBtn = document.getElementById('homeDemoRunBtn');
    const demoResultEl = document.getElementById('homeDemoResult');

    let authMode = 'signin'; // 'signin' | 'signup'
    let session = loadSession();

    const params = new URLSearchParams(global.location.search || '');
    if (params.get('room') && !session) {
      session = { name: 'Team Guest', email: 'guest@mindflux.local', provider: 'invite', avatar: '🤝' };
      saveSession(session);
    }

    function showAuthError(msg) {
      if (!errorBox) return;
      if (!msg) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
        return;
      }
      errorBox.textContent = msg;
      errorBox.classList.remove('hidden');
    }

    function showPickerError(msg) {
      if (!googlePickerErrorBox) return;
      if (!msg) {
        googlePickerErrorBox.classList.add('hidden');
        googlePickerErrorBox.textContent = '';
        return;
      }
      googlePickerErrorBox.textContent = msg;
      googlePickerErrorBox.classList.remove('hidden');
    }

    function applyPageVisibility(showHomeExplicitly = false) {
      const signedIn = Boolean(session);
      const showHome = !signedIn || showHomeExplicitly;

      if (homeView) homeView.classList.toggle('hidden', !showHome);
      if (workView) workView.classList.toggle('hidden', showHome);
      if (fluxBotRoot) fluxBotRoot.classList.toggle('hidden', showHome);
      if (returnWorkBtn) returnWorkBtn.classList.toggle('hidden', !signedIn);
      if (ytSignInBtn) ytSignInBtn.classList.toggle('hidden', signedIn);

      if (global.location?.hash !== undefined && !params.get('room')) {
        const targetHash = showHome ? '#/login' : '#/dashboard';
        if (global.location.hash !== targetHash && global.history?.replaceState) {
          try {
            global.history.replaceState(null, '', `${global.location.pathname || ''}${global.location.search || ''}${targetHash}`);
          } catch (_) {
            global.location.hash = targetHash;
          }
        }
      }

      if (topUserLabel) {
        if (signedIn && session.picture) {
          topUserLabel.innerHTML = `<img class="top-user-avatar" src="${escapeHtml(session.picture)}" alt="" /> ${escapeHtml(session.name)}`;
        } else {
          topUserLabel.textContent = signedIn ? `${session.avatar || '🌟'} ${session.name}` : '👤 Guest';
        }
      }
      if (typeof onSessionChange === 'function') onSessionChange(session, !showHome);
    }

    function completeSignIn(user) {
      session = {
        name: String(user.name || 'Creator').trim(),
        email: String(user.email || '').trim().toLowerCase(),
        provider: user.provider || 'email',
        avatar: user.avatar || '🚀',
        picture: user.picture || '',
        signedInAt: Date.now(),
      };
      rememberAccount(session);
      saveSession(session);
      showAuthError('');
      showPickerError('');
      if (googleModal) googleModal.classList.add('hidden');
      if (global.MindfluxAudio) global.MindfluxAudio.playVictory();
      applyPageVisibility(false);
    }

    function handleGisCredential(response) {
      const payload = decodeJwtPayload(response?.credential);
      if (!payload || !payload.email) {
        showAuthError('Google Sign-In did not return a valid profile.');
        return;
      }
      completeSignIn({
        name: payload.name || payload.given_name || payload.email.split('@')[0],
        email: payload.email,
        provider: 'google-gis',
        avatar: '🔵',
        picture: payload.picture || '',
      });
    }

    let gisRetryCount = 0;
    function renderOfficialGoogleButtonIfReady() {
      const cfg = global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {};
      const hasSupabaseOrFirebase = (cfg.supabaseUrl && cfg.supabaseAnonKey) || (cfg.firebaseApiKey && cfg.firebaseAuthDomain);
      if (!gisOfficialMount || !cfg.googleClientId || hasSupabaseOrFirebase) {
        if (gisOfficialMount) gisOfficialMount.classList.add('hidden');
        if (googleBtn) googleBtn.classList.remove('hidden');
        return;
      }
      if (!global.google?.accounts?.id) {
        if (gisRetryCount < 15) {
          gisRetryCount += 1;
          setTimeout(renderOfficialGoogleButtonIfReady, 350);
        }
        return;
      }
      try {
        global.google.accounts.id.initialize({
          client_id: cfg.googleClientId,
          callback: handleGisCredential,
          auto_select: false,
        });
        gisOfficialMount.innerHTML = '';
        global.google.accounts.id.renderButton(gisOfficialMount, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'pill',
          text: authMode === 'signup' ? 'signup_with' : 'signin_with',
          width: 310,
        });
        gisOfficialMount.classList.remove('hidden');
        if (googleBtn) googleBtn.classList.add('hidden');
      } catch (_) {}
    }

    function setAuthMode(mode) {
      authMode = mode === 'signup' ? 'signup' : 'signin';
      const isSignup = authMode === 'signup';
      authTabs.forEach((b) => b.classList.toggle('active', b.dataset.authTab === authMode));
      if (authCardHeading) {
        authCardHeading.textContent = isSignup ? 'Create Your MindFlux Account' : 'Sign In to Start Building';
      }
      if (googleBtnText) {
        googleBtnText.textContent = isSignup ? 'Sign up with Google' : 'Sign in with Google';
      }
      if (nameRow) nameRow.classList.toggle('hidden', !isSignup);
      if (confirmRow) confirmRow.classList.toggle('hidden', !isSignup);
      if (submitBtn) {
        submitBtn.textContent = isSignup ? '✨ CREATE ACCOUNT & DASHBOARD' : '🚀 SIGN IN TO DASHBOARD';
      }
      renderOfficialGoogleButtonIfReady();
      showAuthError('');
    }

    async function launchRealGoogleOAuth(cfgOverride) {
      const cfg = cfgOverride || (global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {});

      // 1. Supabase Google OAuth (real Google redirect flow back to MindFlux Dashboard)
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        try {
          const client = await ensureSupabaseClient(cfg);
          const redirectTo = `${global.location.origin}${global.location.pathname}`;
          const { error } = await client.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo, queryParams: { prompt: 'select_account' } },
          });
          if (error) {
            showAuthError(error.message);
            return false;
          }
          return true;
        } catch (err) {
          const msg = err?.message || 'Supabase Google OAuth could not start.';
          showAuthError(msg);
          return false;
        }
      }

      // 2. Firebase GoogleAuthProvider (real Google popup + persistent Firebase auth)
      if (cfg.firebaseApiKey && cfg.firebaseAuthDomain) {
        let auth = firebaseAuthInstance;
        let provider = null;
        try {
          if (!auth) auth = await ensureFirebaseAuth(cfg);
          provider = new global.firebase.auth.GoogleAuthProvider();
          provider.setCustomParameters({ prompt: 'select_account' });
          const cred = await auth.signInWithPopup(provider);
          const u = cred.user;
          completeSignIn({
            name: u.displayName || (u.email ? u.email.split('@')[0] : 'Google Creator'),
            email: u.email || 'google-user@mindflux.local',
            provider: 'firebase-google',
            avatar: '🔵',
            picture: u.photoURL || '',
          });
          return true;
        } catch (err) {
          if (auth && provider && (err?.code === 'auth/popup-blocked' || err?.code === 'auth/operation-not-supported-in-this-environment')) {
            try {
              await auth.signInWithRedirect(provider);
              return true;
            } catch (redirectErr) {
              const rMsg = redirectErr?.message || 'Firebase Google redirect sign-in failed.';
              showAuthError(rMsg);
              return false;
            }
          }
          const msg = err?.message || 'Firebase Google sign-in cancelled or domain not authorized.';
          showAuthError(msg);
          return false;
        }
      }

      // 3. Google Identity Services OAuth2 Popup
      if (cfg.googleClientId) {
        if (!global.google?.accounts?.oauth2) {
          const waitMsg = 'Google Sign-In library is still loading — try again in a second or check ad-blocker settings.';
          showAuthError(waitMsg);
          return false;
        }
        try {
          const tokenClient = global.google.accounts.oauth2.initTokenClient({
            client_id: cfg.googleClientId,
            scope: 'openid email profile',
            prompt: 'select_account',
            callback: async (tokenResponse) => {
              if (!tokenResponse || tokenResponse.error || !tokenResponse.access_token) {
                const msg = tokenResponse?.error_description || tokenResponse?.error || 'Google Sign-In was cancelled.';
                showAuthError(msg);
                return;
              }
              try {
                const profileResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const profile = await profileResp.json();
                completeSignIn({
                  name: profile.name || profile.given_name || (profile.email ? profile.email.split('@')[0] : 'Google Creator'),
                  email: profile.email || 'google@mindflux.local',
                  provider: 'google-oauth',
                  avatar: '🔵',
                  picture: profile.picture || '',
                });
              } catch (_) {
                showAuthError('Signed in with Google, but failed to fetch your Google profile info.');
              }
            },
          });
          tokenClient.requestAccessToken();
          return true;
        } catch (err) {
          const msg = err?.message || 'Could not launch Google OAuth popup. Check Authorized JavaScript Origins.';
          showAuthError(msg);
          return false;
        }
      }

      return false;
    }

    async function hydrateCloudAuthSessionsOnBoot() {
      const cfg = global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {};
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        try {
          const client = await ensureSupabaseClient(cfg);
          const { data } = await client.auth.getSession();
          const u = data?.session?.user;
          if (u && u.email) {
            completeSignIn({
              name: u.user_metadata?.full_name || u.user_metadata?.name || u.email.split('@')[0],
              email: u.email,
              provider: 'supabase',
              avatar: '🔵',
              picture: u.user_metadata?.avatar_url || '',
            });
          }
          client.auth.onAuthStateChange((event, supaSession) => {
            if (event === 'SIGNED_IN' && supaSession?.user?.email) {
              const su = supaSession.user;
              completeSignIn({
                name: su.user_metadata?.full_name || su.user_metadata?.name || su.email.split('@')[0],
                email: su.email,
                provider: 'supabase',
                avatar: '🔵',
                picture: su.user_metadata?.avatar_url || '',
              });
            }
          });
        } catch (_) {}
      } else if (cfg.firebaseApiKey && cfg.firebaseAuthDomain) {
        try {
          const auth = await ensureFirebaseAuth(cfg);
          const redir = await auth.getRedirectResult().catch(() => null);
          if (redir?.user?.email && !session) {
            const ru = redir.user;
            completeSignIn({
              name: ru.displayName || ru.email.split('@')[0],
              email: ru.email,
              provider: 'firebase-google',
              avatar: '🔵',
              picture: ru.photoURL || '',
            });
          }
          auth.onAuthStateChanged((fbUser) => {
            if (fbUser && fbUser.email && !session) {
              completeSignIn({
                name: fbUser.displayName || fbUser.email.split('@')[0],
                email: fbUser.email,
                provider: 'firebase',
                avatar: '🔵',
                picture: fbUser.photoURL || '',
              });
            }
          });
        } catch (_) {}
      }
    }

    function renderSavedAccountsList() {
      if (!googleSavedAccountsList) return;
      const accounts = loadRememberedAccounts();
      googleSavedAccountsList.innerHTML = accounts.map((acc) => `
        <button type="button" class="google-acc-btn" data-pick-email="${escapeHtml(acc.email)}" data-pick-name="${escapeHtml(acc.name)}" data-pick-avatar="${escapeHtml(acc.avatar || '🔵')}">
          <span class="google-acc-left">
            <span class="google-avatar">${escapeHtml(acc.avatar || '🔵')}</span>
            <span>
              <strong>${escapeHtml(acc.name)}</strong>
              <div class="mono-meta">${escapeHtml(acc.email)}</div>
            </span>
          </span>
          <span class="google-acc-go">Confirm →</span>
        </button>
      `).join('');

      googleSavedAccountsList.querySelectorAll('[data-pick-email]').forEach((btn) => {
        btn.addEventListener('click', () => {
          completeSignIn({
            name: btn.dataset.pickName || 'Creator',
            email: btn.dataset.pickEmail || 'student@gmail.com',
            provider: 'google',
            avatar: btn.dataset.pickAvatar || '🔵',
          });
        });
      });
    }

    function openGoogleAccountModal() {
      renderSavedAccountsList();
      showPickerError('');
      const typedEmail = String(emailInput?.value || '').trim().toLowerCase();
      if (googleCustomEmail && typedEmail && typedEmail.includes('@')) {
        googleCustomEmail.value = typedEmail;
      }
      googleModal?.classList.remove('hidden');
      if (!googleSavedAccountsList?.children?.length) {
        googleCustomEmail?.focus();
      }
    }

    function renderHomeDemo(rawText) {
      if (!demoResultEl) return;
      const engine = global.MindfluxEngine;
      const synth = engine ? engine.synthesize(rawText) : { actions: [] };
      const items = (synth.actions || []).slice(0, 3);
      if (!items.length) {
        demoResultEl.innerHTML = '<div class="empty-mini">Click a spark pill or type an idea to watch MindFlux color-code and schedule it!</div>';
        return;
      }
      const colors = engine ? engine.DEFAULT_CATEGORY_COLORS : {};
      const dayLabels = ['☀️ Today', '🌅 Tomorrow', '📅 Day +2'];
      demoResultEl.innerHTML = items.map((act, idx) => {
        const meta = colors[act.theme?.id] || colors.IDEA || { hex: '#BAE6FD', accent: '#0284C7', label: 'Project' };
        return `
          <div class="home-demo-card" style="background:${meta.hex}; border-left:6px solid ${meta.accent};">
            <div class="eco-item-top">
              <strong>${escapeHtml(act.emoji)} ${escapeHtml(act.title)}</strong>
              <span class="badge-brutal">${dayLabels[idx % dayLabels.length]}</span>
            </div>
            <span class="mono-meta">${escapeHtml(meta.label)} • ${escapeHtml(act.badge)}</span>
          </div>
        `;
      }).join('');
    }

    demoChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.homeDemo || '';
        if (demoInput) demoInput.value = val;
        if (global.MindfluxAudio) global.MindfluxAudio.playPop();
        renderHomeDemo(val);
      });
    });

    demoRunBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playPress();
      renderHomeDemo(demoInput?.value || 'Build volcano model at 4pm and practice flashcards');
    });

    authTabs.forEach((btn) => {
      btn.addEventListener('click', () => setAuthMode(btn.dataset.authTab));
    });

    async function handleQuickOrOAuthGoogleSignIn() {
      if (global.MindfluxAudio) global.MindfluxAudio.playClick();
      const cfg = global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {};
      if ((cfg.supabaseUrl && cfg.supabaseAnonKey) || cfg.googleClientId || (cfg.firebaseApiKey && cfg.firebaseAuthDomain)) {
        await launchRealGoogleOAuth(cfg);
      } else {
        openGoogleAccountModal();
      }
    }

    ytSignInBtn?.addEventListener('click', handleQuickOrOAuthGoogleSignIn);

    togglePassBtn?.addEventListener('click', () => {
      if (!passInput) return;
      const isPw = passInput.type === 'password';
      passInput.type = isPw ? 'text' : 'password';
      togglePassBtn.textContent = isPw ? '🙈' : '👁️';
    });

    authForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = String(emailInput?.value || '').trim().toLowerCase();
      const password = String(passInput?.value || '');
      const confirmPw = String(confirmInput?.value || '');
      const fullName = String(nameInput?.value || '').trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        showAuthError('Password must be at least 6 characters.');
        return;
      }
      if (authMode === 'signup') {
        if (!fullName) {
          showAuthError('Please enter your full name to create your account.');
          return;
        }
        if (password !== confirmPw) {
          showAuthError('Passwords do not match — please re-enter your confirmation password.');
          return;
        }
      }

      const cfg = global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {};

      // 1. Real Supabase Email/Password Auth if configured
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        try {
          const client = await ensureSupabaseClient(cfg);
          if (authMode === 'signup') {
            const { data, error } = await client.auth.signUp({
              email,
              password,
              options: { data: { full_name: fullName } },
            });
            if (error) {
              showAuthError(error.message);
              return;
            }
            if (!data.session) {
              showAuthError(`Check ${email} to confirm your signup, then click Sign In!`);
              return;
            }
            completeSignIn({ name: fullName, email, provider: 'supabase-email', avatar: '🌟' });
          } else {
            const { data, error } = await client.auth.signInWithPassword({ email, password });
            if (error) {
              showAuthError(error.message);
              return;
            }
            const u = data.user;
            completeSignIn({
              name: u?.user_metadata?.full_name || email.split('@')[0],
              email: u?.email || email,
              provider: 'supabase-email',
              avatar: '🚀',
            });
          }
          return;
        } catch (err) {
          showAuthError(err?.message || 'Supabase authentication failed.');
          return;
        }
      }

      // 2. Real Firebase Email/Password Auth if configured
      if (cfg.firebaseApiKey && cfg.firebaseAuthDomain) {
        try {
          const auth = await ensureFirebaseAuth(cfg);
          if (authMode === 'signup') {
            const cred = await auth.createUserWithEmailAndPassword(email, password);
            if (cred.user && fullName) await cred.user.updateProfile({ displayName: fullName });
            completeSignIn({ name: fullName, email, provider: 'firebase-email', avatar: '🌟' });
          } else {
            const cred = await auth.signInWithEmailAndPassword(email, password);
            const u = cred.user;
            completeSignIn({
              name: u.displayName || email.split('@')[0],
              email: u.email || email,
              provider: 'firebase-email',
              avatar: '🚀',
            });
          }
          return;
        } catch (err) {
          showAuthError(err?.message || 'Authentication failed.');
          return;
        }
      }

      // 3. Local SHA-256 account fallback
      const users = loadUsers();
      const pwHash = await hashSecret(password);

      if (authMode === 'signup') {
        if (users[email]) {
          showAuthError('An account with this email already exists — click Sign In above!');
          return;
        }
        users[email] = { name: fullName, email, pwHash, avatar: '🌟', createdAt: Date.now() };
        saveUsers(users);
        completeSignIn({ name: fullName, email, provider: 'email', avatar: '🌟' });
      } else {
        const existing = users[email];
        if (!existing) {
          showAuthError('No account found for that email — click ✨ Sign Up to create one!');
          return;
        }
        if (existing.pwHash !== pwHash) {
          showAuthError('Incorrect password for that account.');
          return;
        }
        completeSignIn({ name: existing.name, email, provider: 'email', avatar: existing.avatar || '🚀' });
      }
    });

    forgotBtn?.addEventListener('click', async () => {
      const email = String(emailInput?.value || '').trim().toLowerCase();
      if (!email) {
        showAuthError('Enter your email above first, then click Forgot Password.');
        return;
      }
      const cfg = global.MindfluxCloud ? global.MindfluxCloud.getCloudConfig() : {};
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        try {
          const client = await ensureSupabaseClient(cfg);
          const { error } = await client.auth.resetPasswordForEmail(email);
          showAuthError(error ? error.message : `Password reset link sent to ${email}!`);
          return;
        } catch (err) {
          showAuthError(err?.message || 'Could not send reset email.');
          return;
        }
      }
      if (cfg.firebaseApiKey && cfg.firebaseAuthDomain) {
        try {
          const auth = await ensureFirebaseAuth(cfg);
          await auth.sendPasswordResetEmail(email);
          showAuthError(`Password reset email sent to ${email}!`);
          return;
        } catch (err) {
          showAuthError(err?.message || 'Could not send reset email.');
          return;
        }
      }
      const users = loadUsers();
      if (users[email]) {
        delete users[email];
        saveUsers(users);
        setAuthMode('signup');
        showAuthError('Local password cleared! Enter your name and a new password in Sign Up.');
      } else {
        showAuthError('No account found for that email — use ✨ Sign Up to register.');
      }
    });

    googleBtn?.addEventListener('click', handleQuickOrOAuthGoogleSignIn);

    googleCustomForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const gEmail = String(googleCustomEmail?.value || '').trim().toLowerCase();
      const gName = String(googleCustomName?.value || '').trim() || (gEmail.split('@')[0] || 'Creator');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gEmail)) {
        showPickerError('Please enter a valid email address (for example name@gmail.com).');
        return;
      }
      completeSignIn({ name: gName, email: gEmail, provider: 'google', avatar: '🔵' });
    });

    googleModalClose?.addEventListener('click', () => googleModal?.classList.add('hidden'));
    googleModal?.addEventListener('click', (e) => {
      if (e.target === googleModal) googleModal.classList.add('hidden');
    });

    guestBtn?.addEventListener('click', () => {
      completeSignIn({ name: 'Explorer', email: 'explorer@mindflux.local', provider: 'guest', avatar: '⚡' });
    });

    goHomeBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playClick();
      applyPageVisibility(true);
    });

    returnWorkBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playClick();
      applyPageVisibility(false);
    });

    signOutBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playClick();
      if (supabaseClientInstance) {
        supabaseClientInstance.auth.signOut().catch(() => {});
      }
      if (firebaseAuthInstance) {
        firebaseAuthInstance.signOut().catch(() => {});
      }
      if (global.google?.accounts?.id) {
        try { global.google.accounts.id.disableAutoSelect(); } catch (_) {}
      }
      session = null;
      saveSession(null);
      setAuthMode('signin');
      applyPageVisibility(true);
    });

    // Protected Dashboard Route Guard
    global.addEventListener('hashchange', () => {
      const h = global.location?.hash || '';
      if ((h === '#/dashboard' || h === '#dashboard') && !session) {
        showAuthError('🔒 Sign in required to open your protected MindFlux Dashboard.');
        applyPageVisibility(true);
      } else if (h === '#/login' && session) {
        applyPageVisibility(true);
      } else if (h === '#/dashboard' && session) {
        applyPageVisibility(false);
      }
    });

    setAuthMode('signin');
    renderHomeDemo('Finish science volcano model at 4pm and write essay outline tomorrow');

    if ((global.location?.hash === '#/dashboard' || global.location?.hash === '#dashboard') && !session) {
      showAuthError('🔒 Sign in required to open your protected MindFlux Dashboard.');
    }

    applyPageVisibility(false);
    hydrateCloudAuthSessionsOnBoot();

    return {
      getSession: () => session,
      goHome: () => applyPageVisibility(true),
      goWork: () => { if (session) applyPageVisibility(false); },
      signOut: () => { session = null; saveSession(null); applyPageVisibility(true); },
    };
  }

  global.MindfluxAuthHome = { init: initHomeAndAuth, loadSession };
})(window);
