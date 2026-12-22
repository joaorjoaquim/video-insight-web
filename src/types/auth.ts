export interface User {
  id: number;
  email: string;
  name: string;
  avatarUrl?: string;
  provider?: string;
  providerId?: string;
  credits: number;
  createdAt: string;
  updatedAt: string;
  githubUsername?: string | null;
  githubStarClaimedWeb?: boolean;
  githubForkClaimedWeb?: boolean;
  githubStarClaimedApi?: boolean;
  githubForkClaimedApi?: boolean;
}

export type AuthMode = "login" | "signup";

/** Why nobody got in. The form has the words; the API's own text is never shown. */
export interface AuthError {
  code: "offline" | "email" | "password" | "credentials" | "taken" | "limited" | "server";
  wait?: { amount: number; unit: string };
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSessionLoading: boolean;
  /** The session check got no answer, which says nothing about whether the person is signed in. */
  isSessionUnreachable: boolean;
  /** The person had a session and the API refused it: they are out without having asked to be. */
  hasExpired: boolean;
  error: AuthError | null;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  referralCode?: string;
}

export type AuthNotice = "oauthFailed" | "emailUnverified" | "sessionExpired" | "signInFirst";

export interface AuthDialogState {
  isOpen: boolean;
  mode: AuthMode;
  /** What happened before the form opened by itself. */
  notice: AuthNotice | null;
}
