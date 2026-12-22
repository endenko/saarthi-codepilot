import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../src/config/env';
import { AIOrchestrator } from '../../src/services/ai/aiOrchestrator';
import { buildUserPrompt, DEBUGGER_SYSTEM_PROMPT } from '../../src/services/ai/prompts';
import {
  AIAnalysisRequest,
  AIProvider,
  AIProviderError,
  GeminiProvider,
  GroqProvider,
} from '../../src/services/ai/providers';
import { AIServiceUnavailableError } from '../../src/utils/errors';
import { createLogger } from '../../src/utils/logger';

const sampleRequest: AIAnalysisRequest = {
  code: 'for (let i = 0; i <= arr.length; i++) sum += arr[i];',
  errorMessage: 'Result is NaN',
  language: 'javascript',
  mode: 'debug',
};

describe('AI Prompt & Groq -> Gemini Fallback Orchestrator (Steps 3, 7, 8)', () => {
  it('enforces the exact Step 7 strict 3-key debugger prompt and untrusted delimiters', () => {
    expect(DEBUGGER_SYSTEM_PROMPT).toContain(
      "You are an expert debugger. Analyse the code and error. Return a JSON with 3 keys: 'explanation', 'fixed_code', and 'best_practice'."
    );
    const userPrompt = buildUserPrompt(sampleRequest);
    expect(userPrompt).toContain('<UNTRUSTED_CODE>');
    expect(userPrompt).toContain('</UNTRUSTED_CODE>');
    expect(userPrompt).toContain('<UNTRUSTED_ERROR>');
  });

  it('uses Groq primary when healthy without falling back', async () => {
    const groqOutput = {
      explanation: 'Loop goes out of bounds at arr[arr.length].',
      fixed_code: 'for (let i = 0; i < arr.length; i++) sum += arr[i];',
      best_practice: 'Use strict < length or Array.prototype.reduce.',
    };

    const primary: AIProvider = {
      name: 'groq',
      isConfigured: () => true,
      analyze: vi.fn().mockResolvedValue(groqOutput),
    };
    const fallback: AIProvider = {
      name: 'gemini',
      isConfigured: () => true,
      analyze: vi.fn(),
    };

    const orchestrator = new AIOrchestrator(primary, fallback, createLogger(true));
    const result = await orchestrator.analyze(sampleRequest);

    expect(result.provider).toBe('groq');
    expect(result.fallbackUsed).toBe(false);
    expect(result.output).toEqual(groqOutput);
    expect(fallback.analyze).not.toHaveBeenCalled();
  });

  it('automatically routes to Gemini when Groq hits HTTP 429 rate limit', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      GROQ_API_KEY: 'gsk_test_live_key_123456',
      GEMINI_API_KEY: 'AIzaSyTestLiveFallbackKey1234567890',
    });

    const groqFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { message: 'Rate limit reached' } }), {
        status: 429,
      })
    );

    const geminiFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      explanation: 'Off-by-one loop condition includes arr.length.',
                      fixed_code: 'for (let i = 0; i < arr.length; i++) sum += arr[i];',
                      best_practice: 'Prefer for..of loops when index is not needed.',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const orchestrator = new AIOrchestrator(
      new GroqProvider(config, groqFetch as unknown as typeof fetch),
      new GeminiProvider(config, geminiFetch as unknown as typeof fetch),
      createLogger(true)
    );

    const result = await orchestrator.analyze(sampleRequest);

    expect(groqFetch).toHaveBeenCalledTimes(1);
    expect(geminiFetch).toHaveBeenCalledTimes(1);
    // Ensure Gemini API key is passed via header rather than URL query param
    const [geminiUrl, geminiInit] = geminiFetch.mock.calls[0];
    expect(String(geminiUrl)).not.toContain('key=');
    expect((geminiInit.headers as Record<string, string>)['x-goog-api-key']).toBe(
      'AIzaSyTestLiveFallbackKey1234567890'
    );

    expect(result.provider).toBe('gemini');
    expect(result.fallbackUsed).toBe(true);
    expect(result.output.explanation).toContain('Off-by-one');
  });

  it('throws AIServiceUnavailableError (503) if both Groq and Gemini fail', async () => {
    const primary: AIProvider = {
      name: 'groq',
      isConfigured: () => true,
      analyze: vi.fn().mockRejectedValue(new AIProviderError('groq', 'timeout', 504)),
    };
    const fallback: AIProvider = {
      name: 'gemini',
      isConfigured: () => true,
      analyze: vi.fn().mockRejectedValue(new AIProviderError('gemini', 'service down', 503)),
    };

    const orchestrator = new AIOrchestrator(primary, fallback, createLogger(true));
    await expect(orchestrator.analyze(sampleRequest)).rejects.toBeInstanceOf(
      AIServiceUnavailableError
    );
  });
});
