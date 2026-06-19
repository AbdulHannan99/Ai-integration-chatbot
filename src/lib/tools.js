// ────────────────────────────────────────────────────────────
// TOOLS — turns the chatbot into a tool-using agent.
//
// Each entry follows Anthropic's tool schema (name / description /
// input_schema). The model sees these definitions and decides when
// to ask for one. The actual work happens in executeTool() below,
// right here in the browser — no backend needed.
// ────────────────────────────────────────────────────────────

export const TOOLS = [
  {
    name: 'calculator',
    description:
      'Evaluate a basic arithmetic expression and return the numeric result. ' +
      'Use this whenever the user asks for a calculation, conversion, or any math — ' +
      'never do the arithmetic yourself. Supports + - * / parentheses, decimals, ' +
      'and the ^ operator for powers (e.g. "2^10").',
    input_schema: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'The arithmetic expression to evaluate, e.g. "1234 * 5678" or "2^10".',
        },
      },
      required: ['expression'],
    },
  },
  {
    name: 'get_current_time',
    description:
      "Get the user's current local date and time. Use this whenever the user asks " +
      'what time or date it is, or needs the current timestamp for an explanation.',
    input_schema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'lookup_it_term',
    description:
      'Look up the precise definition of a common IT / computer-science term from a ' +
      'curated glossary. Use this to ground definitions in trusted text before explaining ' +
      'an acronym or concept to the user.',
    input_schema: {
      type: 'object',
      properties: {
        term: {
          type: 'string',
          description: 'The IT term or acronym to look up, e.g. "VPN", "DNS", "RAM".',
        },
      },
      required: ['term'],
    },
  },
];

// ────────────────────────────────────────────────────────────
// SERVER TOOLS — Anthropic's built-in, server-side tools.
//
// These are fundamentally different from the client tools above:
// Anthropic RUNS them on its own servers inside a single
// /v1/messages request. We don't execute anything for them — we
// just enable them here and display the result blocks that stream
// back (server_tool_use + *_tool_result). The model is
// claude-sonnet-4-6, so we use the latest tool versions.
// ────────────────────────────────────────────────────────────
export const SERVER_TOOLS = [
  { type: 'web_search_20260209', name: 'web_search', max_uses: 5 },
  { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 5 },
  // NOTE: we do NOT declare code_execution explicitly. The 2026 web tools use
  // "dynamic filtering", which requires code execution, so Anthropic
  // auto-injects a `code_execution` tool. Declaring our own would collide
  // ("tool names must be unique"). The auto-injected tool is still usable by
  // Claude for general "run this code" requests, and it streams back the same
  // code_execution_tool_result blocks our UI already renders.
];

// Beta header that enables the auto-injected code execution tool.
export const CODE_EXECUTION_BETA = 'code-execution-2025-08-25';

// ────────────────────────────────────────────────────────────
// IT GLOSSARY — the data source for the lookup_it_term tool.
// ────────────────────────────────────────────────────────────
export const IT_GLOSSARY = {
  api: 'API (Application Programming Interface): a defined set of rules that lets two pieces of software talk to each other, like a waiter taking orders between you and a kitchen.',
  cpu: 'CPU (Central Processing Unit): the "brain" of a computer that carries out instructions and performs calculations.',
  dns: 'DNS (Domain Name System): the internet\'s phone book — it translates human-friendly names like example.com into the numeric IP addresses computers use.',
  firewall: 'Firewall: a security barrier (hardware or software) that monitors and filters network traffic, blocking unauthorized connections.',
  http: 'HTTP (HyperText Transfer Protocol): the rules browsers and servers use to request and send web pages.',
  https: 'HTTPS: HTTP with encryption (TLS), so data exchanged between your browser and a website is private and tamper-resistant.',
  ip: 'IP address (Internet Protocol address): a unique numeric label assigned to each device on a network so data knows where to go.',
  json: 'JSON (JavaScript Object Notation): a lightweight, human-readable text format for structuring data, widely used by APIs.',
  latency: 'Latency: the delay between sending a request and receiving a response, usually measured in milliseconds.',
  ram: 'RAM (Random Access Memory): fast, temporary memory the computer uses for data it is actively working on; it clears when powered off.',
  rom: 'ROM (Read-Only Memory): non-volatile memory with permanent instructions (like firmware) that survive a power-off.',
  ssd: 'SSD (Solid State Drive): fast storage with no moving parts that keeps data even when the computer is off.',
  ssl: 'SSL/TLS: cryptographic protocols that encrypt data in transit, providing the secure padlock in your browser.',
  tcp: 'TCP (Transmission Control Protocol): a reliable, connection-based protocol that guarantees data arrives complete and in order.',
  udp: 'UDP (User Datagram Protocol): a fast, connectionless protocol that sends data without guarantees — great for video calls and games.',
  url: 'URL (Uniform Resource Locator): the web address that points to a specific resource, like https://example.com/page.',
  vpn: 'VPN (Virtual Private Network): an encrypted tunnel over the internet that hides your traffic and makes you appear to connect from another location.',
  vm: 'VM (Virtual Machine): a software-based computer that runs its own operating system on top of a physical host machine.',
  dom: 'DOM (Document Object Model): the browser\'s live, tree-shaped representation of a web page that JavaScript can read and change.',
  sql: 'SQL (Structured Query Language): the standard language for storing, querying, and managing data in relational databases.',
  cache: 'Cache: a temporary store of frequently used data kept close at hand so it can be retrieved faster next time.',
};

// ────────────────────────────────────────────────────────────
// SAFE CALCULATOR — a tiny recursive-descent parser.
// No eval(): we only accept digits, decimals, parentheses and the
// operators + - * / ^, so arbitrary JavaScript can never run.
// ────────────────────────────────────────────────────────────
function safeCalculate(expression) {
  const src = String(expression);
  if (!/^[\d\s.+\-*/^()]+$/.test(src)) {
    throw new Error('Expression contains unsupported characters. Only numbers and + - * / ^ ( ) are allowed.');
  }

  let pos = 0;
  const peek = () => src[pos];
  const skipSpaces = () => {
    while (pos < src.length && /\s/.test(src[pos])) pos++;
  };

  // expr   := term (('+' | '-') term)*
  // term   := power (('*' | '/') power)*
  // power  := unary ('^' power)?       (right-associative)
  // unary  := '-'? primary
  // primary:= number | '(' expr ')'

  function parseExpr() {
    let value = parseTerm();
    skipSpaces();
    while (peek() === '+' || peek() === '-') {
      const op = peek();
      pos++;
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
      skipSpaces();
    }
    return value;
  }

  function parseTerm() {
    let value = parsePower();
    skipSpaces();
    while (peek() === '*' || peek() === '/') {
      const op = peek();
      pos++;
      const rhs = parsePower();
      if (op === '/' && rhs === 0) throw new Error('Division by zero.');
      value = op === '*' ? value * rhs : value / rhs;
      skipSpaces();
    }
    return value;
  }

  function parsePower() {
    const base = parseUnary();
    skipSpaces();
    if (peek() === '^') {
      pos++;
      const exponent = parsePower();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary() {
    skipSpaces();
    if (peek() === '-') {
      pos++;
      return -parseUnary();
    }
    if (peek() === '+') {
      pos++;
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    skipSpaces();
    if (peek() === '(') {
      pos++;
      const value = parseExpr();
      skipSpaces();
      if (peek() !== ')') throw new Error('Missing closing parenthesis.');
      pos++;
      return value;
    }
    let num = '';
    while (pos < src.length && /[\d.]/.test(src[pos])) {
      num += src[pos];
      pos++;
    }
    if (num === '') throw new Error('Expected a number.');
    const parsed = Number(num);
    if (Number.isNaN(parsed)) throw new Error(`Invalid number: "${num}".`);
    return parsed;
  }

  const result = parseExpr();
  skipSpaces();
  if (pos < src.length) throw new Error(`Unexpected character at position ${pos}: "${src[pos]}".`);
  if (!Number.isFinite(result)) throw new Error('Result is not a finite number.');
  return result;
}

// ────────────────────────────────────────────────────────────
// executeTool — runs a tool by name and ALWAYS returns a string.
// Errors are returned as text so they can be fed back to the model
// as a tool_result instead of crashing the agent loop.
// ────────────────────────────────────────────────────────────
export function executeTool(name, input = {}) {
  try {
    switch (name) {
      case 'calculator': {
        const expression = input.expression ?? '';
        const result = safeCalculate(expression);
        return `${expression} = ${result}`;
      }

      case 'get_current_time': {
        const now = new Date();
        const date = now.toLocaleDateString(undefined, {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        const time = now.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time';
        return `${date} at ${time} (${tz})`;
      }

      case 'lookup_it_term': {
        const term = String(input.term ?? '').trim();
        if (!term) return 'No term provided to look up.';
        const key = term.toLowerCase().replace(/[^a-z0-9]/g, '');
        const definition = IT_GLOSSARY[key];
        if (definition) return definition;
        return `"${term}" was not found in the IT glossary. Explain it from general IT knowledge instead, and note that it wasn't in the curated glossary.`;
      }

      default:
        return `Unknown tool: "${name}".`;
    }
  } catch (err) {
    return `Tool error (${name}): ${err.message}`;
  }
}
