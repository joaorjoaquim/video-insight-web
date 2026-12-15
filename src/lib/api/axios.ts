import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { currentTurn, requestRefresh, SessionCheckError, type Session } from '../auth/session';

let _accessToken: string | null = null;
let _onLogout: (() => void) | null = null;
let _onTokenRefreshed: ((session: Session) => void) | null = null;

export function setAccessToken(token: string | null): void {
  _accessToken = token;
}

export function setLogoutHandler(fn: () => void): void {
  _onLogout = fn;
}

export function setTokenRefreshedHandler(fn: (session: Session) => void): void {
  _onTokenRefreshed = fn;
}

/** A request that had no session to run with. It never reached the network. */
export class NoSessionError extends Error {
  constructor() {
    super('No session');
    this.name = 'NoSessionError';
  }
}

let settleSession: () => void;
const sessionReady = new Promise<void>((resolve) => {
  settleSession = resolve;
});
/** Called once the first session check has finished, whatever its result. */
export const markSessionReady = () => settleSession();
/** Resolves once that check has finished. */
export const whenSessionReady = () => sessionReady;

const WITHOUT_SESSION = ['/auth/login', '/auth/signup'];

type SessionRequest = InternalAxiosRequestConfig & { _retry?: boolean; _turn?: AbortSignal };

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Pages paint before the session is known, so their requests wait for it here. Without a token they stop: sent
// anyway, they would get a 401 and start a refresh that nobody needs.
api.interceptors.request.use(async (config: SessionRequest) => {
  if (!WITHOUT_SESSION.includes(config.url ?? '')) {
    if (!_accessToken) await sessionReady;
    if (!_accessToken) throw new NoSessionError();
  }
  config._turn = currentTurn();
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as SessionRequest;
    const isExpired =
      error.response?.status === 401 && !original._retry && !WITHOUT_SESSION.includes(original.url ?? '');
    if (!isExpired) return Promise.reject(error);
    // Asked before somebody got in or out: the answer is about a session that is no longer this one.
    if (original._turn?.aborted) return Promise.reject(new NoSessionError());

    original._retry = true;
    try {
      const session = await requestRefresh();
      _accessToken = session.accessToken;
      _onTokenRefreshed?.(session);
    } catch (refreshError) {
      const reason = refreshError instanceof SessionCheckError && refreshError.reason;
      if (reason === 'superseded') return Promise.reject(new NoSessionError());
      if (reason === 'refused') performLogout();
      return Promise.reject(error);
    }
    return api(original);
  }
);

function performLogout(): void {
  _accessToken = null;
  if (_onLogout) {
    _onLogout();
  } else if (typeof window !== 'undefined') {
    window.location.href = '/';
  }
}

export default api;
