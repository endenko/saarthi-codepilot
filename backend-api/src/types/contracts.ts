import { z } from 'zod';

export type UserPlan = 'free' | 'pro' | 'enterprise';
export type AnalysisMode = 'debug' | 'optimize' | 'diagnostics';
export type AIProviderName = 'groq' | 'gemini';
export type CRMSyncStatus = 'pending' | 'synced' | 'failed';

export const WELCOME_EMAIL_COPY =
  'Welcome to CodePilot! Need help with a bigger project? Reply to this email to get a free consultation.';

export const CRM_LEAD_SOURCE = 'Saarthi CodePilot';
export const CRM_LEAD_INTEREST = 'Tech/Development Services';

export const CodeAnalyzeInputSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Code snippet is required')
    .max(50_000, 'Code snippet exceeds maximum size of 50,000 characters'),
  errorMessage: z
    .string()
    .trim()
    .max(8_000, 'Error message exceeds maximum length')
    .optional()
    .default(''),
  language: z
    .string()
    .trim()
    .max(40)
    .regex(/^[a-zA-Z0-9_+#.-]*$/, 'Invalid language identifier')
    .optional()
    .default('javascript'),
  mode: z.enum(['debug', 'optimize', 'diagnostics']).optional().default('debug'),
  filename: z.string().trim().max(200).optional(),
});

export type CodeAnalyzeInput = z.infer<typeof CodeAnalyzeInputSchema>;

/**
 * Strict 3-key AI output contract required by Step 7:
 * { explanation, fixed_code, best_practice }
 */
export const AIAnalysisOutputSchema = z.object({
  explanation: z.string().min(1, 'AI explanation cannot be empty'),
  fixed_code: z.string().min(1, 'AI fixed_code cannot be empty'),
  best_practice: z.string().min(1, 'AI best_practice cannot be empty'),
});

export type AIAnalysisOutput = z.infer<typeof AIAnalysisOutputSchema>;

export const RegisterInputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required').max(254),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is too short')
    .max(25, 'Phone number is too long')
    .regex(/^[+0-9()\-\s]+$/, 'Invalid phone number format')
    .optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password exceeds maximum length'),
});

export type RegisterInput = z.infer<typeof RegisterInputSchema>;

export const LoginInputSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

export type LoginInput = z.infer<typeof LoginInputSchema>;

/**
 * Accepts camelCase (name, email, phone) or PascalCase (Name, Email, Phone)
 * from the VS Code / Chrome extension signup form.
 */
const RawExtensionSignupSchema = z
  .object({
    name: z.string().optional(),
    Name: z.string().optional(),
    email: z.string().optional(),
    Email: z.string().optional(),
    phone: z.string().optional(),
    Phone: z.string().optional(),
    password: z.string().min(8).max(128).optional(),
    platform: z.enum(['vscode', 'chrome', 'web']).optional().default('vscode'),
  })
  .transform((raw) => ({
    name: (raw.name ?? raw.Name ?? '').trim(),
    email: (raw.email ?? raw.Email ?? '').trim().toLowerCase(),
    phone: (raw.phone ?? raw.Phone ?? '').trim(),
    password: raw.password,
    platform: raw.platform,
  }))
  .pipe(
    z.object({
      name: z.string().min(1, 'Name is required').max(120),
      email: z.string().email('Valid email is required').max(254),
      phone: z
        .string()
        .min(7, 'Phone is required and must be at least 7 digits')
        .max(25, 'Phone exceeds maximum length')
        .regex(/^[+0-9()\-\s]+$/, 'Invalid phone number format'),
      password: z.string().min(8).max(128).optional(),
      platform: z.enum(['vscode', 'chrome', 'web']),
    })
  );

export const ExtensionSignupInputSchema = RawExtensionSignupSchema;
export type ExtensionSignupInput = z.infer<typeof ExtensionSignupInputSchema>;

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type FeedbackCategory = 'bug' | 'feature' | 'accuracy' | 'ux';
export type ClientPlatform = 'vscode' | 'chrome' | 'web';

export const FeedbackInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  category: z.enum(['bug', 'feature', 'accuracy', 'ux']).default('accuracy'),
  message: z
    .string()
    .trim()
    .min(3, 'Feedback message must be at least 3 characters')
    .max(2000, 'Feedback message exceeds maximum length'),
  platform: z.enum(['vscode', 'chrome', 'web']).optional().default('web'),
});

export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;

export interface FeedbackRecord {
  id: string;
  userId: string | null;
  rating: number;
  category: FeedbackCategory;
  message: string;
  platform: ClientPlatform;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string | null;
  plan: UserPlan;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  plan: UserPlan;
  createdAt: string;
}

export interface CodeLogRecord {
  id: string;
  userId: string | null;
  clientFingerprint: string | null;
  language: string;
  mode: AnalysisMode;
  codeSnippet: string;
  errorMessage: string | null;
  errorType: string;
  aiProvider: AIProviderName;
  fallbackUsed: boolean;
  aiResponse: AIAnalysisOutput;
  latencyMs: number;
  createdAt: string;
}

export interface CRMLeadRecord {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  source: string;
  interest: string;
  crmSyncStatus: CRMSyncStatus;
  crmExternalId: string | null;
  welcomeEmailTriggered: boolean;
  welcomeEmailMessage: string;
  idempotencyKey: string | null;
  requestHash: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface APIErrorPayload {
  error: {
    code: string;
    message: string;
    upgradeAction?: 'SIGN_IN_WITH_KARYA_SAARTHI';
    details?: unknown;
  };
}
