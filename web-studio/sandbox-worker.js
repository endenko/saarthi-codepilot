/* Isolated Web Worker for running JavaScript snippets in Saarthi CodePilot.
 * No DOM access; terminated by main thread after 1500ms if non-terminating.
 */
self.onmessage = function onMessage(event) {
  const code = String(event.data?.code || '');
  const logs = [];
  const start = performance.now();

  function formatArg(arg) {
    if (typeof arg === 'string') return arg;
    if (arg === undefined) return 'undefined';
    if (arg === null) return 'null';
    if (typeof arg === 'number' && Number.isNaN(arg)) return 'NaN';
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  }

  const sandboxConsole = {
    log: (...args) => logs.push({ level: 'log', text: args.map(formatArg).join(' ') }),
    info: (...args) => logs.push({ level: 'log', text: args.map(formatArg).join(' ') }),
    warn: (...args) => logs.push({ level: 'warn', text: args.map(formatArg).join(' ') }),
    error: (...args) => logs.push({ level: 'error', text: args.map(formatArg).join(' ') }),
  };

  try {
    // Shadow network APIs inside the worker scope
    const fn = new Function(
      'console',
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'importScripts',
      `"use strict";\n${code}`
    );
    const returnValue = fn(sandboxConsole, undefined, undefined, undefined, undefined);
    if (returnValue !== undefined && logs.length === 0) {
      logs.push({ level: 'log', text: `→ ${formatArg(returnValue)}` });
    }
    self.postMessage({
      ok: true,
      logs,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    });
  } catch (err) {
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    self.postMessage({
      ok: false,
      logs,
      error: message,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    });
  }
};
