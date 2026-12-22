import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthError, AuthMode, AuthState, User, LoginFormData, SignupFormData } from '../../types/auth';
import * as authApi from '../../lib/api/authApi';
import { setAccessToken as setAxiosToken, whenSessionReady } from '../../lib/api/axios';
import { toAuthError } from '../../lib/auth/auth-error';
import { requestRefresh, SessionCheckError, signIn, signOut, type Session } from '../../lib/auth/session';

function setSessionCookie(): void {
  if (typeof window !== 'undefined') {
    document.cookie = 'sv_session=1; path=/; max-age=2592000; samesite=lax';
  }
}

/** Whether this browser had a session the last time it was here. The API has the last word. */
export const hasSessionCookie = () => /(?:^|;\s*)sv_session=1/.test(document.cookie);

function clearSessionCookie(): void {
  if (typeof window !== 'undefined') {
    document.cookie = 'sv_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  isSessionLoading: true,
  isSessionUnreachable: false,
  hasExpired: false,
  error: null,
};

/** Logging in and signing up differ only in the request. */
function getInThunk<Data>(mode: AuthMode, request: (data: Data) => Promise<authApi.AuthResponse>) {
  return createAsyncThunk<
    authApi.AuthResponse,
    Data,
    { state: { auth: AuthState }; rejectValue: AuthError | null }
  >(
    `auth/${mode}`,
    async (data, { getState, rejectWithValue }) => {
      // The first session check ends in a logout when there is no session: a login sent before it would be undone.
      await whenSessionReady();
      if (getState().auth.isAuthenticated) return rejectWithValue(null);
      try {
        const response = await signIn(() => request(data));
        setAxiosToken(response.accessToken);
        setSessionCookie();
        return response;
      } catch (error) {
        return rejectWithValue(toAuthError(error, mode));
      }
    },
    {
      condition: (_, { getState }) => {
        const { isLoading, isAuthenticated } = getState().auth;
        return !isLoading && !isAuthenticated;
      },
    }
  );
}

export const loginUser = getInThunk<LoginFormData>('login', authApi.login);
export const signupUser = getInThunk<SignupFormData>('signup', authApi.signup);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await authApi.getProfile();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
    }
  },
  {
    condition: (_, { getState }) => {
      const { auth } = getState() as { auth: AuthState };
      return !auth.isLoading;
    },
  }
);

export const refreshSession = createAsyncThunk<
  Session,
  void,
  { rejectValue: SessionCheckError['reason']; rejectedMeta: { remembered: boolean } }
>(
  'auth/refreshSession',
  async (_, { rejectWithValue }) => {
    // The API refuses with the same 401 somebody who never signed in and somebody whose session ended.
    const remembered = hasSessionCookie();
    try {
      const session = await requestRefresh();
      setAxiosToken(session.accessToken);
      setSessionCookie();
      return session;
    } catch (error) {
      return rejectWithValue(error instanceof SessionCheckError ? error.reason : 'unanswered', { remembered });
    }
  }
);

/** Forgets the person in this tab. The session itself ends in `logoutUser`. */
export const forgetSession = createAsyncThunk('auth/forgetSession', async (_, { dispatch }) => {
  setAxiosToken(null);
  clearSessionCookie();
  dispatch(logout());
});

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { dispatch }) => {
  signOut();
  await dispatch(forgetSession());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isSessionUnreachable = false;
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isSessionLoading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    applyRefreshedToken: (state, action: PayloadAction<Session>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      state.isSessionUnreachable = false;
      state.hasExpired = false;
    },
    /** A request was refused in the middle of a visit, and so was the refresh. */
    sessionExpired: (state) => {
      state.hasExpired = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.hasExpired = false;
        state.isSessionUnreachable = false;
        state.isSessionLoading = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      })
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.hasExpired = false;
        state.isSessionUnreachable = false;
        state.isSessionLoading = false;
        state.error = null;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.hasExpired = false;
        state.isSessionUnreachable = false;
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.hasExpired = false;
        state.isSessionUnreachable = false;
        state.isSessionLoading = false;
        state.error = null;
      })
      .addCase(refreshSession.rejected, (state, action) => {
        // Somebody got in or out while it was asked: the state already says who.
        if (action.payload === 'superseded') return;
        state.isSessionLoading = false;
        state.isSessionUnreachable = action.payload !== 'refused';
        if (action.payload === 'refused') {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
          if (action.meta.remembered) state.hasExpired = true;
          clearSessionCookie();
        }
      });
  },
});

export const { logout, clearError, applyRefreshedToken, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
