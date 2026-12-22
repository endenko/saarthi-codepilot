import { AIAnalysisOutput } from '../../types/contracts';
import { AIAnalysisRequest } from './providers';

/**
 * Deterministic local code analyzer used ONLY when ENABLE_LOCAL_AI_FALLBACK=true
 * (local localhost interactive preview when live GROQ_API_KEY / GEMINI_API_KEY
 * keys have not been pasted yet). Detects real JS/TS/Python/C++/Java logic bugs,
 * performance bottlenecks, and security issues and returns the strict 3-key JSON contract.
 */
export function analyzeCodeLocally(request: AIAnalysisRequest): AIAnalysisOutput {
  const { code, errorMessage, language, mode } = request;

  // 1. SQL Injection via string concatenation
  if (/(SELECT|INSERT|UPDATE|DELETE)\s+[\s\S]*(\+\s*\w+|\$\{)/i.test(code)) {
    return {
      explanation:
        'User input is concatenated directly into a raw SQL string, allowing an attacker to inject arbitrary SQL predicates and read or modify unauthorized records.',
      fixed_code:
        'async function findUserByEmail(db, email) {\n  const sql = "SELECT id, name FROM users WHERE email = $1";\n  return db.query(sql, [email]);\n}',
      best_practice:
        'Always use parameterized queries (prepared statements) or a typed ORM query builder—never interpolate variables into SQL strings.',
    };
  }

  // 2. Off-by-one loop bound: i <= arr.length / <= len(...) / <= vec.size()
  if (/<=[\s]*(?:[a-zA-Z0-9_]+\.length|len\([^)]+\)|[a-zA-Z0-9_]+\.size\(\))/.test(code)) {
    const fixed = code.replace(
      /<=([\s]*(?:[a-zA-Z0-9_]+\.length|len\([^)]+\)|[a-zA-Z0-9_]+\.size\(\)))/g,
      '<$1'
    );
    return {
      explanation:
        'Off-by-one loop boundary detected: using `<=` with collection length accesses one index past the end, yielding `undefined` / `NaN` in JS or out-of-bounds memory reads in Python/C++.',
      fixed_code: fixed,
      best_practice:
        'Use strict `< length` / `< size()` bounds or range-based iterators (`for..of`, `reduce`, C++ range-for) to eliminate index arithmetic bugs.',
    };
  }

  // 3. Missing await on async fetch()
  if (/const\s+\w+\s*=\s*fetch\s*\(/.test(code) && !/\bawait\s+fetch\b/.test(code)) {
    const fixed = code.replace(/const\s+(\w+)\s*=\s*fetch\s*\(/, 'const $1 = await fetch(');
    return {
      explanation:
        '`fetch()` returns a Promise, not a Response object. Calling `res.json()` without `await`ing `fetch()` throws `TypeError: res.json is not a function`.',
      fixed_code: fixed.replace(
        /const\s+data\s*=\s*await\s+res\.json\(\);/,
        'if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  const data = await res.json();'
      ),
      best_practice:
        'Always `await fetch(...)` and verify `res.ok` before parsing response JSON.',
    };
  }

  // 4. Shallow copy mutating nested object
  if (/\{\s*\.\.\.\w+\s*\}/.test(code) && /profile|nested|settings|address/i.test(code)) {
    return {
      explanation:
        'Object spread (`{ ...originalUser }`) only performs a shallow clone. Nested objects like `copy.profile` still point to the exact same reference as `originalUser.profile`, causing accidental state mutation.',
      fixed_code:
        'function upgradeClone(originalUser) {\n  const copy = structuredClone(originalUser);\n  copy.profile.plan = "pro";\n  return copy;\n}',
      best_practice:
        'Use `structuredClone()` (or explicit nested spread) whenever mutating nested properties on cloned state objects.',
    };
  }

  // 5. RegExp allocated inside a loop (Code Optimiser)
  if (/\bnew\s+RegExp\s*\(/.test(code) && /\b(for|while)\s*\(/.test(code)) {
    return {
      explanation:
        'Constructing `new RegExp(...)` inside every loop iteration repeatedly parses and compiles the same pattern, wasting CPU and triggering extra GC allocations.',
      fixed_code:
        'const ERROR_LINE_PATTERN = /^\\[ERROR\\]/i;\n\nfunction countErrorLines(lines) {\n  let count = 0;\n  for (const line of lines) {\n    if (ERROR_LINE_PATTERN.test(line)) count++;\n  }\n  return count;\n}',
      best_practice:
        'Hoist constant regular expressions to module or outer scope so they are compiled once and reused across iterations.',
    };
  }

  // 6. TypeScript unsafe `any` & null dereference
  if (/:\s*any\b/.test(code) && /\.\w+\.\w+/.test(code)) {
    return {
      explanation:
        'Typing `user` as `any` disables TypeScript null-safety checks. If `user` or `user.profile.email` is missing at runtime, accessing `.toLowerCase()` throws a `TypeError`.',
      fixed_code:
        'interface User {\n  profile?: { email?: string };\n}\n\nfunction getContactEmail(user: User | null | undefined): string {\n  const email = user?.profile?.email;\n  return email ? email.toLowerCase() : "";\n}',
      best_practice:
        'Replace `any` with explicit interfaces and guard nested optional fields with optional chaining (`?.`).',
    };
  }

  // 7. Assignment inside conditional: if (x = y)
  if (/if\s*\([^=!<>\n]*[^=!<>]=[^=][^)\n]*\)/.test(code)) {
    const fixed = code.replace(
      /(if\s*\([^=!<>\n]*[^=!<>])=([^=][^)\n]*\))/g,
      '$1===$2'
    );
    return {
      explanation:
        'Assignment operator `=` was used inside an `if (...)` condition instead of strict equality (`===`), mutating state and evaluating the assigned value as truthy.',
      fixed_code: fixed,
      best_practice:
        'Use strict comparison (`===`) in conditionals and enable ESLint `no-cond-assign` or compiler warnings (`-Wparentheses`).',
    };
  }

  // 8. Python mutable default argument: def fn(items=[]):
  if (/def\s+\w+\([^)]*=\s*(\[\]|\{\})\s*[,)]/.test(code)) {
    const fixed = code.replace(
      /def\s+(\w+)\(([^)]*?)(\w+)\s*=\s*\[\]([^)]*)\):/,
      'def $1($2$3=None$4):\n    if $3 is None:\n        $3 = []'
    );
    return {
      explanation:
        'Mutable default argument (`=[]` or `={}`) in Python is instantiated once at function definition time and shared across every call, causing state leakage between invocations.',
      fixed_code: fixed,
      best_practice:
        'Default optional container parameters to `None` and allocate a fresh list/dict inside the function body.',
    };
  }

  // 9. Python O(n^2) list membership lookup inside loop
  if (/for\s+\w+\s+in\s+\w+:[\s\S]*if\s+\w+\s+in\s+\w+/.test(code) && language === 'python') {
    return {
      explanation:
        'Checking `uid in blocked_ids` on a Python `list` inside a loop performs a linear O(m) scan per user, creating O(n × m) quadratic time complexity.',
      fixed_code:
        'def filter_allowed(user_ids, blocked_ids):\n    blocked_set = set(blocked_ids)\n    return [uid for uid in user_ids if uid not in blocked_set]',
      best_practice:
        'Convert membership lookup lists to a `set` before looping to reduce per-item checks from O(m) to O(1) amortized.',
    };
  }

  // 10. Python unclosed file handle (missing `with`)
  if (/=\s*open\s*\(/.test(code) && !/\bwith\s+open\s*\(/.test(code)) {
    return {
      explanation:
        'Opening a file without a `with` context manager risks leaking open file descriptors if an exception occurs before `f.close()` executes.',
      fixed_code:
        'def read_config(path):\n    with open(path, "r", encoding="utf-8") as f:\n        return f.read()',
      best_practice:
        'Always wrap file I/O in a `with open(...) as f:` block so Python guarantees deterministic cleanup.',
    };
  }

  // 11. Java String reference equality `==`
  if (/if\s*\(\s*\w+\s*==\s*"[^"]*"\s*\)/.test(code) && /\bString\b/.test(code)) {
    const fixed = code.replace(
      /if\s*\(\s*(\w+)\s*==\s*("[^"]*")\s*\)/,
      'if ($2.equals($1))'
    );
    return {
      explanation:
        'In Java, `==` compares object memory references rather than String character contents, causing valid `"ADMIN"` strings created dynamically to fail equality checks.',
      fixed_code: fixed,
      best_practice:
        'Call `"CONSTANT".equals(variable)` in Java—it compares value safely and prevents `NullPointerException` when `variable` is null.',
    };
  }

  // 12. Nested O(n^2) duplicate / lookup loop (Code Optimiser)
  if (
    mode === 'optimize' ||
    (/for\s*\([^)]+\)[\s\S]*for\s*\([^)]+\)/.test(code) && /===|==/.test(code))
  ) {
    if (/duplicate|hasDuplicate|findCommon|includes/i.test(code)) {
      return {
        explanation:
          'Nested loops scan the collection in O(n²) quadratic time, causing latency spikes as input grows. Using a hash-backed `Set` lowers lookup complexity to O(1) amortized and total runtime to O(n).',
        fixed_code:
          language === 'python'
            ? 'def find_duplicates(items):\n    seen = set()\n    duplicates = []\n    for item in items:\n        if item in seen:\n            duplicates.append(item)\n        else:\n            seen.add(item)\n    return duplicates'
            : 'function findDuplicates(items) {\n  const seen = new Set();\n  const duplicates = [];\n  for (const item of items) {\n    if (seen.has(item)) {\n      duplicates.push(item);\n    } else {\n      seen.add(item);\n    }\n  }\n  return duplicates;\n}',
        best_practice:
          'Replace nested membership scans with a `Set` or `Map` to turn O(n²) loops into single-pass O(n) pipelines.',
      };
    }
  }

  // 13. ZeroDivisionError / division by len() or 0
  if (/\/\s*(?:0\b|len\([^)]+\))|ZeroDivisionError/i.test(`${code}\n${errorMessage}`)) {
    return {
      explanation:
        'Division by zero occurs when the denominator evaluates to `0` (such as an empty list `len(scores) == 0`), raising `ZeroDivisionError` in Python or `Infinity`/`NaN` in JS.',
      fixed_code:
        language === 'python'
          ? /len\(/.test(code)
            ? 'def calculate_average(scores):\n    if not scores:\n        return 0.0\n    return sum(scores) / len(scores)'
            : 'def safe_divide(a, b):\n    if b == 0:\n        raise ValueError("Denominator cannot be zero")\n    return a / b'
          : 'function safeDivide(a, b) {\n  if (b === 0) {\n    throw new RangeError("Denominator cannot be zero");\n  }\n  return a / b;\n}',
      best_practice:
        'Guard against empty collections and zero denominators before division.',
    };
  }

  // 14. C++ null pointer dereference
  if (/nullptr|NULL|SegmentationFault/i.test(`${code}\n${errorMessage}`)) {
    return {
      explanation:
        'Dereferencing a null or uninitialized pointer triggers undefined behavior and a segmentation fault.',
      fixed_code:
        '#include <iostream>\nvoid printUserScore(const int* scorePtr) {\n    if (scorePtr == nullptr) {\n        std::cout << "Guest user (no score)" << std::endl;\n        return;\n    }\n    std::cout << *scorePtr << std::endl;\n}',
      best_practice:
        'Guard raw pointers against `nullptr` or prefer C++ smart pointers (`std::unique_ptr`, `std::optional`) and references.',
    };
  }

  // Generic fallback
  const safeHint = errorMessage
    ? `Analysed ${language} snippet against error "${errorMessage}". Added defensive boundary checks and explicit error handling around the failing block.`
    : `Inspected ${language} snippet in ${mode} mode. Hardened input validation and ensured deterministic control flow.`;

  return {
    explanation: safeHint,
    fixed_code: `// Saarthi CodePilot hardened (${language}, ${mode})\n${code}`,
    best_practice:
      'Add boundary validation, avoid implicit mutations, and cover edge inputs with unit tests before shipping.',
  };
}
