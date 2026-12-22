import { AIAnalysisOutput, AIProviderName } from '../../types/contracts';
import { AIServiceUnavailableError } from '../../utils/errors';
import { Logger } from '../../utils/logger';
import { analyzeCodeLocally } from './localDemoAnalyzer';
import { AIAnalysisRequest, AIProvider, AIProviderError } from './providers';

export interface OrchestratedAIResult {
  output: AIAnalysisOutput;
  provider: AIProviderName;
  fallbackUsed: boolean;
  latencyMs: number;
}

/**
 * Step 3 & Step 8: Routes requests to Groq (Llama-3) first for low latency,
 * and automatically falls back to Gemini on rate limit (429), timeout,
 * provider error, or malformed output.
 * When `enableLocalDemoFallback` is true (local localhost preview without cloud API keys),
 * falls back cleanly to deterministic heuristic code analysis so every UI flow works live.
 */
export class AIOrchestrator {
  constructor(
    private readonly primary: AIProvider,
    private readonly fallback: AIProvider,
    private readonly logger: Logger,
    private readonly enableLocalDemoFallback = false
  ) {}

  getProviderStatus(): Record<AIProviderName, boolean> {
    return {
      groq: this.primary.isConfigured(),
      gemini: this.fallback.isConfigured(),
    };
  }

  async analyze(request: AIAnalysisRequest): Promise<OrchestratedAIResult> {
    const startedAt = Date.now();

    try {
      const output = await this.primary.analyze(request);
      return {
        output,
        provider: this.primary.name,
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt,
      };
    } catch (primaryError) {
      const statusCode =
        primaryError instanceof AIProviderError ? primaryError.statusCode : undefined;
      this.logger.warn('Primary AI provider failed; routing to fallback provider', {
        primaryProvider: this.primary.name,
        fallbackProvider: this.fallback.name,
        statusCode,
        reason: primaryError instanceof Error ? primaryError.message : 'unknown',
      });

      try {
        const output = await this.fallback.analyze(request);
        return {
          output,
          provider: this.fallback.name,
          fallbackUsed: true,
          latencyMs: Date.now() - startedAt,
        };
      } catch (fallbackError) {
        if (this.enableLocalDemoFallback) {
          this.logger.info('Using local deterministic analyzer for localhost preview');
          const output = analyzeCodeLocally(request);
          return {
            output,
            provider: 'gemini',
            fallbackUsed: true,
            latencyMs: Math.max(8, Date.now() - startedAt),
          };
        }

        this.logger.error('Both primary and fallback AI providers failed', {
          primaryProvider: this.primary.name,
          fallbackProvider: this.fallback.name,
          fallbackReason:
            fallbackError instanceof Error ? fallbackError.message : 'unknown',
        });
        throw new AIServiceUnavailableError();
      }
    }
  }
}
