import api from "./axios";

export interface SignupData {
  email: string;
  password: string;
  referralCode?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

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

export interface CreditMovement {
  id: number;
  amount: number;
  type: string;
  createdAt: string;
  /** The video's id, for what was charged or given back for a video. */
  referenceId?: string;
  referenceType?: string;
  /** Arrives empty when the video was deleted. */
  video?: { id?: number; title?: string };
}

export interface CreditsResponse {
  credits: number;
  transactions: CreditMovement[];
  pagination: {
    nextCursor: string | null;
    limit: number;
  };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

// An answer that never comes must not leave the person waiting.
const ANSWER_LIMIT = { timeout: 20_000 };

// Signup
export const signup = async (data: SignupData): Promise<AuthResponse> => {
  const response = await api.post("/auth/signup", data, ANSWER_LIMIT);
  return response.data;
};

// Login
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await api.post("/auth/login", data, ANSWER_LIMIT);
  return response.data;
};

// Get user profile
export const getProfile = async (): Promise<User> => {
  const response = await api.get("/user/profile");
  return response.data;
};

// OAuth redirect URLs
export type OAuthProvider = "google" | "discord" | "github";

export const getOAuthUrl = (provider: OAuthProvider): string => {
  return `${
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
  }/auth/oauth/${provider}`;
};

// Get user credits and transactions
export const getCredits = async (limit = 20, cursor?: string): Promise<CreditsResponse> => {
  const response = await api.get("/credits", { params: { limit, ...(cursor ? { cursor } : {}) } });
  return response.data;
};

export interface RedeemPromoResponse {
  credits: number;
  coinsAdded: number;
  message: string;
}

export const redeemPromoCode = async (code: string): Promise<RedeemPromoResponse> => {
  const response = await api.post("/credits/redeem", { code: code.trim().toUpperCase() });
  return response.data;
};

export interface ReferralInfo {
  referralCode: string;
  referralUrl: string;
  referralsCount: number;
  creditsEarned: number;
}

export const getReferralInfo = async (): Promise<ReferralInfo> => {
  const response = await api.get("/user/referral");
  return response.data;
};

export const refreshSession = async (): Promise<AuthResponse> => {
  // The whole first paint of a private page waits for this answer.
  const response = await api.post('/auth/refresh', undefined, ANSWER_LIMIT);
  return response.data;
};

export const logoutApi = async (): Promise<void> => {
  await api.post('/auth/logout');
};
