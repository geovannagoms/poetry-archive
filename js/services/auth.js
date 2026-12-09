
import { nhost } from '../config/nhost.js';
import { generatePKCEPair } from '@nhost/nhost-js/auth';

const PKCE_STORAGE_KEY = 'poetry-archive:pkce-verifier';

export async function signUp(email, password) {
  const { verifier, challenge } = await generatePKCEPair();

  localStorage.setItem(PKCE_STORAGE_KEY, verifier);

  try {
    const response = await nhost.auth.signUpEmailPassword({
      email,
      password,
      options: {
        redirectTo: `${window.location.origin}/?verify=1`,
      },
      codeChallenge: challenge,
    });

    return {
      requiresEmailVerification: !response.body?.session,
      response,
    };
  } catch (error) {
    localStorage.removeItem(PKCE_STORAGE_KEY);
    throw error;
  }
}

export async function signIn(email, password) {
  return await nhost.auth.signInEmailPassword({
    email,
    password,
  });
}

export async function completeEmailVerification(code) {
  const verifier = localStorage.getItem(PKCE_STORAGE_KEY);

  if (!verifier) {
    throw new Error('Código de verificação não encontrado no navegador.');
  }

  const response = await nhost.auth.tokenExchange({
    code,
    codeVerifier: verifier,
  });

  localStorage.removeItem(PKCE_STORAGE_KEY);

  return response;
}

export async function signOut() {
  const session = nhost.getUserSession();

  if (session?.refreshTokenId) {
    await nhost.auth.signOut({
      refreshToken: session.refreshTokenId,
    });
  }

  nhost.clearSession();
}

export function getCurrentSession() {
  return nhost.getUserSession();
}
