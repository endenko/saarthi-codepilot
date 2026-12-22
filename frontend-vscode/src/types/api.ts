export type AnalysisMode = 'debug' | 'optimize' | 'diagnostics';

export interface CodeAnalyzeRequest {
  code: string;
  errorMessage?: string;
  language?: string;
  mode?: AnalysisMode;
  filename?: string;
}

export interface CodeAnalyzeResponse {
  explanation: string;
  fixed_code: string;
  best_practice: string;
  meta: {
    provider: 'groq' | 'gemini';
    fallbackUsed: boolean;
    errorType: string;
    latencyMs: number;
    remainingFreeRequests: number | null;
    authenticated: boolean;
  };
}

export interface ExtensionSignupRequest {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  plan: 'free' | 'pro' | 'enterprise';
}

export interface AuthResponse {
  token: string;
  expiresIn: string;
  user: AuthUser;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    upgradeAction?: 'SIGN_IN_WITH_KARYA_SAARTHI';
    details?: unknown;
  };
}
