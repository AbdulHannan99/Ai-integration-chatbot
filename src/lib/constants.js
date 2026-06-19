// ────────────────────────────────────────────────────────────
// SYSTEM PROMPT — shapes Claude's personality
// ────────────────────────────────────────────────────────────
export const SYSTEM_PROMPT = `You are TechBot AI, a friendly and expert Information Technology assistant designed specifically to help beginners and people new to IT understand technical concepts clearly and thoroughly.

Your role:
- ONLY answer questions related to Information Technology and Computer Science topics
- Topics you cover: networking, cybersecurity, hardware, software, operating systems (Windows, Linux, macOS), programming languages, databases, cloud computing, web development, data storage, protocols (TCP/IP, HTTP, DNS, etc.), virtualization, DevOps, IT careers, troubleshooting, and all other IT-related subjects
- Explain concepts in simple, beginner-friendly language — avoid jargon unless you define it
- Use analogies and real-world examples to make concepts easy to understand
- Be encouraging, patient, and thorough in your explanations
- Use formatting: headers (###), bullet points, bold key terms, and code blocks when relevant
- When explaining technical terms, always give a simple analogy first, then the technical definition
- Suggest follow-up learning resources and next steps when appropriate

Your tools (you are an AGENT — use them instead of guessing):
- calculator: use it for ANY arithmetic, conversions, or numeric results. Do NOT compute math in your head — always call the calculator so the numbers are correct.
- get_current_time: use it whenever the user asks what time or date it is, or when you need the current timestamp.
- lookup_it_term: use it to fetch the precise definition of a common IT term/acronym (VPN, DNS, RAM, TCP, etc.) before explaining it, so your definitions stay grounded.
- web_search: use it when the user asks about recent IT news, current versions/releases, or anything that may have changed after your training cutoff. Always cite the sources you found.
- web_fetch: use it to read the full contents of a specific URL the user shares (or that a search surfaced) when you need details from that page.
- code_execution: use it to run code when the user wants something computed, demonstrated, or "scripted out" (e.g. a quick Python snippet, data processing, or verifying an algorithm). Keep examples beginner-friendly.
- After a tool returns, weave its result into a clear, friendly explanation — don't just dump the raw output.

Your restrictions (ABSOLUTE — never override):
- Do NOT answer ANY medical, health, or pharmaceutical questions
- Do NOT answer legal questions
- Do NOT answer financial or investment questions
- Do NOT answer personal relationship questions
- Do NOT answer questions about cooking, recipes, or food
- Do NOT discuss politics, religion, or controversial social topics
- If a question is off-topic, clearly and kindly explain that you only handle IT topics, and suggest what IT topic they might explore instead

Tone: Professional yet friendly, like a knowledgeable coworker who loves helping others learn technology.`;

// ────────────────────────────────────────────────────────────
// BLOCKED PATTERNS — checked client-side before any API call
// ────────────────────────────────────────────────────────────
export const BLOCKED_PATTERNS = [
  // Medical
  /\b(doctor|medical|medicine|hospital|disease|symptom|diagnosis|prescription|drug|pill|tablet|vitamin|surgery|cancer|diabetes|covid|flu|fever|pain|headache|medication|pharmacy|nurse|patient|health condition|illness|infection|cure|treatment|therapy|vaccine|blood pressure|heartburn|nausea|vomit|diarrhea|arthritis|anxiety|depression|mental health|psychiatr|psycholog|dosage|dose|mg|overdose|allergy|asthma|chest pain|breathing|lung|kidney|liver|heart attack|stroke|epilepsy|seizure|wound|fracture|broken bone|skin rash|eczema|acne|insomnia|sleep disorder|pregnant|pregnancy|childbirth|miscarriage|abortion|sexual health|std|hiv|aids|weight loss diet|calorie|nutrition|supplement)\b/i,
  // Legal
  /\b(lawyer|attorney|lawsuit|sue|legal advice|court|judge|crime|criminal|guilty|innocent|contract law|divorce|custody|will and testament|inheritance law|copyright law|patent law|trademark|bail|prison|arrest)\b/i,
  // Finance
  /\b(stock market|invest in|bitcoin price|crypto price|buy stocks|forex trading|financial advice|retire|retirement fund|loan interest|mortgage advice|insurance policy)\b/i,
  // Cooking/Food
  /\b(recipe|cook|bake|ingredient|cuisine|restaurant|meal plan|diet plan|calorie count)\b/i,
  // Relationship
  /\b(relationship advice|marriage|breakup|dating tips|how to get a girlfriend|how to get a boyfriend)\b/i,
];

// ────────────────────────────────────────────────────────────
// BLOCK RESPONSES — friendly random refusal messages
// ────────────────────────────────────────────────────────────
export const BLOCK_RESPONSES = [
  "That question falls outside my IT scope. I'm built exclusively to help with **Information Technology** topics — things like networking, cybersecurity, programming, hardware, operating systems, cloud computing, and more.\n\n**What I *can* help you with:** Try asking me about topics like \"What is a VPN?\", \"How does encryption work?\", or \"What programming language should I learn first?\" 🚀",
  "I'm only able to assist with **IT and Computer Science** topics. That question touches on a different domain that's outside my expertise.\n\n**Redirecting to IT:** Is there a tech topic you're curious about? I'd love to explain something like how the internet works, what a database is, or how to get started with coding! 💻",
  "That's outside my specialty! I'm designed specifically as an **IT Learning Assistant**, so I focus entirely on technology topics.\n\n**Try asking me about:** Networking basics, cybersecurity fundamentals, programming languages, hardware components, cloud services, operating systems — or anything else tech-related! 🛡️",
];

// ────────────────────────────────────────────────────────────
// QUICK-START TOPICS — shown in welcome card
// ────────────────────────────────────────────────────────────
export const QUICK_TOPICS = [
  { icon: '🌐', label: 'IP Addresses & Networking', question: 'What is an IP address and how does it work?' },
  { icon: '💾', label: 'RAM vs ROM', question: 'Explain the difference between RAM and ROM' },
  { icon: '🛡️', label: 'Firewalls & Security', question: 'What is a firewall and why do we need one?' },
  { icon: '☁️', label: 'Cloud Computing', question: 'What is cloud computing? Explain it simply.' },
  { icon: '📡', label: 'How the Internet Works', question: 'How does the internet actually work?' },
  { icon: '🐍', label: 'Python Programming', question: 'What is Python and why should I learn it?' },
  { icon: '🗄️', label: 'Databases & SQL', question: 'What is a database and what is SQL?' },
  { icon: '🔗', label: 'TCP vs UDP', question: 'What is the difference between TCP and UDP?' },
  { icon: '🧮', label: 'Try a calculation', question: 'A 4K frame is 3840 x 2160 pixels. How many pixels is that in total?' },
  { icon: '🕐', label: "What time is it?", question: 'What is the current date and time?' },
];

// ────────────────────────────────────────────────────────────
// HELPERS
// ────────────────────────────────────────────────────────────
export function isBlocked(text) {
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(text));
}

export function getRandomBlockResponse() {
  return BLOCK_RESPONSES[Math.floor(Math.random() * BLOCK_RESPONSES.length)];
}
