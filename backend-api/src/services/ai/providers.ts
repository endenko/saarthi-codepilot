import { AppConfig } from '../../config/env';
import {
  AIAnalysisOutput,
  AIAnalysisOutputSchema,
  AIProviderName,
  AnalysisMode,
} from '../../types/contracts';
import { buildUserPrompt, DEBUGGER_SYSTEM_PROMPT } from './prompts';

export interface AIAnalysisRequest {
  code: string;
  errorMessage: string;
  language: string;
  mode: AnalysisMode;
  filename?: string;
}

export interface AIProvider {
  readonly name: AIProviderName;
  isConfigured(): boolean;
  analyze(request: AIAnalysisRequest): Promise<AIAnalysisOutput>;
}

export class AIProviderError extends Error {
  constructor(
    public readonly provider: AIProviderName,
    message: string,
    public readonly statusCode?: number,
    public readonly retryable = true
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}

/**
 * Safely parses raw model text into the strict 3-key AIAnalysisOutput contract.
 * Handles occasional markdown code fences if a model emits them despite JSON mode.
 */
export function parseStrictAIResponse(
  rawText: string,
  provider: AIProviderName
): AIAnalysisOutput {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(unfenced);
  } catch {
    throw new AIProviderError(
      provider,
      `Provider ${provider} returned non-JSON payload`,
      undefined,
      true
    );
  }

  const validated = AIAnalysisOutputSchema.safeParse(parsed);
  if (!validated.success) {
    throw new AIProviderError(
      provider,
      `Provider ${provider} response did not match 3-key contract: ${validated.error.issues
        .map((i) => i.path.join('.'))
        .join(', ')}`,
      undefined,
      true
    );
  }

  return validated.data;
}

export class GroqProvider implements AIProvider {
  public readonly name: AIProviderName = 'groq';
  private static readonly ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

  constructor(
    private readonly config: AppConfig,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  isConfigured(): boolean {
    return Boolean(this.config.GROQ_API_KEY && !this.config.GROQ_API_KEY.startsWith('gsk_replace'));
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisOutput> {
    if (!this.isConfigured()) {
      throw new AIProviderError('groq', 'Groq API key is not configured', 503, true);
    }

    const userPrompt = buildUserPrompt(request);
    let response: Response;
    try {
      response = await this.fetchImpl(GroqProvider.ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: this.config.GROQ_MODEL,
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: DEBUGGER_SYSTEM_PROMPT },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(this.config.AI_REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new AIProviderError(
        'groq',
        `Groq request failed: ${error instanceof Error ? error.message : 'network error'}`,
        undefined,
        true
      );
    }

    if (!response.ok) {
      const reason = response.status === 429 ? 'rate limited' : `HTTP ${response.status}`;
      throw new AIProviderError('groq', `Groq API error (${reason})`, response.status, true);
    }

    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      throw new AIProviderError('groq', 'Groq API returned empty completion content', 502, true);
    }

    return parseStrictAIResponse(content, 'groq');
  }
}

export class GeminiProvider implements AIProvider {
  public readonly name: AIProviderName = 'gemini';

  constructor(
    private readonly config: AppConfig,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.GEMINI_API_KEY && !this.config.GEMINI_API_KEY.startsWith('replace_with')
    );
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisOutput> {
    if (!this.isConfigured()) {
      throw new AIProviderError('gemini', 'Gemini API key is not configured', 503, false);
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.config.GEMINI_MODEL
    )}:generateContent`;
    const userPrompt = buildUserPrompt(request);

    let response: Response;
    try {
      response = await this.fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.config.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: DEBUGGER_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                explanation: { type: 'STRING' },
                fixed_code: { type: 'STRING' },
                best_practice: { type: 'STRING' },
              },
              required: ['explanation', 'fixed_code', 'best_practice'],
            },
          },
        }),
        signal: AbortSignal.timeout(this.config.AI_REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new AIProviderError(
        'gemini',
        `Gemini request failed: ${error instanceof Error ? error.message : 'network error'}`,
        undefined,
        false
      );
    }

    if (!response.ok) {
      throw new AIProviderError(
        'gemini',
        `Gemini API error (HTTP ${response.status})`,
        response.status,
        false
      );
    }

    const body = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = body.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new AIProviderError('gemini', 'Gemini API returned empty candidate text', 502, false);
    }

    return parseStrictAIResponse(text, 'gemini');
  }
}
