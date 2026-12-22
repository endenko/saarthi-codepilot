import {
  ApiErrorResponse,
  AuthResponse,
  CodeAnalyzeRequest,
  CodeAnalyzeResponse,
  ExtensionSignupRequest,
} from '../types/api';

export interface ExtensionSignupResponse extends AuthResponse {
  lead: {
    id: string;
    source: string;
    interest: string;
    crmSyncStatus: string;
    welcomeEmailTriggered: boolean;
    welcomeEmailMessage: string;
    replayed: boolean;
  };
}

export class SaarthiApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly upgradeAction?: 'SIGN_IN_WITH_KARYA_SAARTHI'
  ) {
    super(message);
    this.name = 'SaarthiApiError';
  }
}

/**
 * Step 17: Connects the VS Code extension UI to the Saarthi CodePilot Backend API
 * (`POST /api/code/analyze`, `POST /api/webhooks/extension-signup`, `POST /api/auth/login`).
 */
export class SaarthiApiClient {
  constructor(
    private readonly getBaseUrl: () => string,
    private readonly getToken: () => Promise<string | undefined>,
    private readonly getClientId: () => string,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  private endpoint(pathSuffix: string): string {
    return `${this.getBaseUrl().replace(/\/+$/, '')}${pathSuffix}`;
  }

  async analyzeCode(payload: CodeAnalyzeRequest): Promise<CodeAnalyzeResponse> {
    const token = await this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Client-Id': this.getClientId(),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await this.fetchImpl(this.endpoint('/api/code/analyze'), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
      throw new SaarthiApiError(
        res.status,
        errBody.error?.code || 'API_ERROR',
        errBody.error?.message || `Backend responded with HTTP ${res.status}`,
        errBody.error?.upgradeAction
      );
    }

    return (await res.json()) as CodeAnalyzeResponse;
  }

  async signupWithKaryaSaarthi(
    payload: ExtensionSignupRequest
  ): Promise<ExtensionSignupResponse> {
    const res = await this.fetchImpl(this.endpoint('/api/webhooks/extension-signup'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': `vscode-${payload.email.trim().toLowerCase()}`,
      },
      body: JSON.stringify({ ...payload, platform: 'vscode' }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
      throw new SaarthiApiError(
        res.status,
        errBody.error?.code || 'SIGNUP_ERROR',
        errBody.error?.message || `Signup failed (HTTP ${res.status})`
      );
    }

    return (await res.json()) as ExtensionSignupResponse;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await this.fetchImpl(this.endpoint('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
      throw new SaarthiApiError(
        res.status,
        errBody.error?.code || 'LOGIN_ERROR',
        errBody.error?.message || `Login failed (HTTP ${res.status})`
      );
    }

    return (await res.json()) as AuthResponse;
  }

  async submitFeedback(payload: {
    rating: number;
    category: 'bug' | 'feature' | 'accuracy' | 'ux';
    message: string;
  }): Promise<{ message: string }> {
    const token = await this.getToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await this.fetchImpl(this.endpoint('/api/feedback'), {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...payload, platform: 'vscode' }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
      throw new SaarthiApiError(
        res.status,
        errBody.error?.code || 'FEEDBACK_ERROR',
        errBody.error?.message || `Feedback failed (HTTP ${res.status})`
      );
    }

    return (await res.json()) as { message: string };
  }
}
