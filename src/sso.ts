// Login único com a Gileade Games (PKCE S256), mesmo modelo do Zaqueu. Sem conta, o jogo segue como convidado.
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken } from 'firebase/auth';

const PLATAFORMA = 'https://gileadegames.vercel.app';
const GAME = 'new-lolo';

// Configuração web pública do Firebase (não é segredo).
export const app = initializeApp({
  apiKey: 'AIzaSyC6SMspgxrR9dgH0JjctdH0NDLzb0Ig-Ig',
  authDomain: 'gileadegameshub.firebaseapp.com',
  projectId: 'gileadegameshub',
  appId: '1:1046949586668:web:a448c78d2cfaaadaa9a7c9',
});
export const auth = getAuth(app);

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const aleatorio = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const redirectUri = () => `${location.origin}/sso/retorno`;

export async function iniciarLogin() {
  const state = aleatorio();
  const verifier = aleatorio();
  sessionStorage.setItem('gge_sso_state', state);
  sessionStorage.setItem('gge_sso_verifier', verifier);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const query = new URLSearchParams({
    game: GAME,
    redirect_uri: redirectUri(),
    state,
    code_challenge: base64url(new Uint8Array(hash)),
    code_challenge_method: 'S256',
  });
  location.replace(`${PLATAFORMA}/api/sso/authorize?${query}`);
}

async function concluirLogin() {
  const query = new URLSearchParams(location.search);
  const code = query.get('code');
  const state = query.get('state');
  history.replaceState(null, '', '/');
  const esperado = sessionStorage.getItem('gge_sso_state');
  const verifier = sessionStorage.getItem('gge_sso_verifier');
  sessionStorage.removeItem('gge_sso_state');
  sessionStorage.removeItem('gge_sso_verifier');
  if (!code || !verifier || !state || state !== esperado) return;
  const res = await fetch(`${PLATAFORMA}/api/sso/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier, game: GAME, redirect_uri: redirectUri() }),
  });
  if (!res.ok) return;
  const data: { customToken?: string } = await res.json();
  if (data.customToken) await signInWithCustomToken(auth, data.customToken);
}

/** Termina quando o retorno do login (se houver) foi tratado. */
export let ssoPronto: Promise<void> = Promise.resolve();

export function initSso() {
  if (location.pathname === '/sso/iniciar') {
    // Já conectado: não repete o login.
    void auth.authStateReady().then(() => {
      if (auth.currentUser) history.replaceState(null, '', '/');
      else return iniciarLogin();
    });
  } else if (location.pathname === '/sso/retorno') {
    ssoPronto = concluirLogin().catch(() => {});
  }
}
