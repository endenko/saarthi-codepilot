import crypto from 'crypto';
import { AnalysisMode } from '../types/contracts';
import { redactSecrets } from './logger';

// Strips ASCII control characters except tab (\x09), newline (\x0A), carriage return (\x0D)
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// Strips HTML/script tags for plain metadata strings (names, filenames, CRM fields)
const HTML_TAG_REGEX = /<\/?[a-zA-Z][^>]*>/g;
const SCRIPT_BLOCK_REGEX = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const EVENT_HANDLER_REGEX = /\bon[a-z]+\s*=\s*(['"]).*?\1/gi;
const JAVASCRIPT_URI_REGEX = /javascript\s*:/gi;

// Prompt delimiter escape patterns so user input cannot break out of untrusted code tags
const DELIMITER_BREAKOUT_REGEX = /<\/?(UNTRUSTED_CODE|UNTRUSTED_ERROR|SYSTEM_PROMPT)>/gi;

export interface SanitizedCodeResult {
  code: string;
  errorMessage: string;
  hadSecretsRedacted: boolean;
  hadInjectionPatternsNeutralized: boolean;
}

/**
 * Sanitises plain user metadata fields (e.g. Name, Phone, Filename) to prevent
 * XSS / script injection into CRM dashboards, emails, or webviews.
 */
export function sanitizePlainText(value: string): string {
  return value
    .replace(CONTROL_CHAR_REGEX, '')
    .replace(SCRIPT_BLOCK_REGEX, '')
    .replace(EVENT_HANDLER_REGEX, '')
    .replace(JAVASCRIPT_URI_REGEX, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sanitises incoming code and error messages before passing to LLM APIs or
 * persisting to code_logs:
 * 1. Removes null bytes & unsafe control chars.
 * 2. Redacts accidentally pasted secrets/API keys so they never leak to third-party AI or logs.
 * 3. Neutralizes `<script>` injection blocks & prompt delimiter breakouts.
 */
export function sanitizeCodeInput(
  rawCode: string,
  rawErrorMessage = ''
): SanitizedCodeResult {
  const cleanedCodeControl = rawCode.replace(CONTROL_CHAR_REGEX, '');
  const cleanedErrorControl = rawErrorMessage.replace(CONTROL_CHAR_REGEX, '');

  const redactedCode = redactSecrets(cleanedCodeControl);
  const redactedError = redactSecrets(cleanedErrorControl);
  const hadSecretsRedacted =
    redactedCode !== cleanedCodeControl || redactedError !== cleanedErrorControl;

  // Neutralize raw <script> tags and prompt delimiter escapes
  const safeCode = redactedCode
    .replace(SCRIPT_BLOCK_REGEX, '/* [SANITIZED_SCRIPT_TAG] */')
    .replace(DELIMITER_BREAKOUT_REGEX, '[ESCAPED_TAG]');

  const safeError = redactedError
    .replace(SCRIPT_BLOCK_REGEX, '[SANITIZED_SCRIPT_TAG]')
    .replace(HTML_TAG_REGEX, '')
    .replace(DELIMITER_BREAKOUT_REGEX, '[ESCAPED_TAG]')
    .trim();

  const hadInjectionPatternsNeutralized =
    safeCode !== redactedCode || safeError !== redactedError;

  return {
    code: safeCode,
    errorMessage: safeError,
    hadSecretsRedacted,
    hadInjectionPatternsNeutralized,
  };
}

/**
 * Normalizes error category for Code_Logs analytics (Step 2 & Step 6).
 */
export function classifyErrorType(errorMessage: string, mode: AnalysisMode): string {
  if (mode === 'optimize') {
    return 'OptimizationOpportunity';
  }
  const normalized = errorMessage.trim();
  if (!normalized) {
    return mode === 'diagnostics' ? 'LogicDiagnostic' : 'LogicError';
  }

  const knownMatch = normalized.match(
    /\b(SyntaxError|TypeError|ReferenceError|RangeError|URIError|EvalError|ZeroDivisionError|IndexError|KeyError|ValueError|AttributeError|NameError|NullPointerException|SegmentationFault|CompileError|RuntimeError)\b/i
  );

  if (knownMatch) {
    return knownMatch[1];
  }

  return 'RuntimeError';
}

export function hashClientFingerprint(rawIdentifier: string): string {
  return crypto.createHash('sha256').update(rawIdentifier).digest('hex').slice(0, 32);
}

export function hashPayload(payload: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}
