import { NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are a technical writer. Given a raw idea and a list of business roles that will own the document, produce a structured documentation draft. The output must include role-specific responsibilities and avoid repeating the same generic text for every role.
When multiple roles are provided, include clearly distinct sections for each role.
Formatting requirements for "content":
- Use Markdown headers (#, ##, ###) for section titles.
- Do not use bold markers (**) as headings.
- Do not use Markdown tables (no pipe table syntax like | ... | or |---|).
- Use bullet lists (-) or numbered lists (1., 2., 3.) when listing items.
- Do not use emojis or icons.
Output valid JSON with exactly these keys (no markdown code fence):
- "title": string, concise document title
- "description": string, 1-2 sentence summary
- "content": string, the full structured document body in Markdown. Include sections relevant to the roles (e.g. Overview, Goals, Scope, Requirements, Acceptance Criteria, Legal/Compliance if legal is a role, etc.). Write in clear, professional language.`;

type DraftPayload = { title?: unknown; description?: unknown; content?: unknown };

function parseDraftPayload(raw: string): DraftPayload {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as DraftPayload;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as DraftPayload;
    }
    throw new Error("LLM returned invalid JSON");
  }
}

function toDraftResponse(parsed: DraftPayload, roles: string[]) {
  const titleRaw = typeof parsed.title === "string" && parsed.title.trim()
    ? parsed.title
    : "Untitled Document";
  const descriptionRaw =
    typeof parsed.description === "string" ? parsed.description : "";
  const contentRaw = typeof parsed.content === "string" ? parsed.content : "";

  return {
    title: sanitizeInlineText(titleRaw),
    description: sanitizeInlineText(descriptionRaw),
    content: sanitizeGeneratedMarkdown(contentRaw),
    roles: roles.join(", "),
  };
}

function sanitizeInlineText(input: string): string {
  return input
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^\s*[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F]+/gu, "")
    .trim();
}

function isTableSeparatorLine(line: string): boolean {
  return /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(line);
}

function isTableRowLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  if (isTableSeparatorLine(trimmed)) return false;
  const cellCount = trimmed.split("|").filter((part) => part.trim().length > 0).length;
  return cellCount >= 2;
}

function tableRowToBullet(line: string): string {
  const cells = line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => sanitizeInlineText(cell))
    .filter(Boolean);

  if (cells.length === 0) return "";
  if (cells.length === 1) return `- ${cells[0]}`;
  return `- ${cells[0]}: ${cells.slice(1).join("; ")}`;
}

function sanitizeGeneratedMarkdown(content: string): string {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];

  for (const rawLine of lines) {
    let line = rawLine
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/^\s*[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F]+\s*/gu, "")
      .replace(/^\s*[•▪◦●○■□◆◇►▸▹▶]\s+/, "- ");

    const boldHeadingMatch = line.match(/^\s*\*\*(.+?)\*\*\s*:?$/);
    if (boldHeadingMatch) {
      line = `## ${boldHeadingMatch[1].trim()}`;
    }

    if (isTableSeparatorLine(line)) {
      continue;
    }
    if (isTableRowLine(line)) {
      const bullet = tableRowToBullet(line);
      if (bullet) out.push(bullet);
      continue;
    }

    out.push(line);
  }

  const hasHeader = out.some((line) => /^\s{0,3}#{1,6}\s+/.test(line));
  const cleaned = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!cleaned) return "## Overview\n\nNo content generated.";
  if (hasHeader) return cleaned;
  return `## Overview\n\n${cleaned}`;
}

async function generateWithOllama(idea: string, rolesList: string) {
  const baseUrl = (process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434").replace(/\/+$/, "");
  const model = (process.env.OLLAMA_MODEL ?? "llama3.1:8b").trim();

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      format: "json",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Idea: ${idea}\n\nRoles that will own this document: ${rolesList}\n\nGenerate the JSON document draft.`,
        },
      ],
      options: { temperature: 0.2 },
    }),
  });

  if (!response.ok) {
    let details = `HTTP ${response.status}`;
    try {
      const payload = (await response.json()) as { error?: unknown };
      if (typeof payload.error === "string") {
        details = payload.error;
      }
    } catch {
      // Ignore JSON parse failures for non-JSON error bodies.
    }
    throw new Error(`Ollama request failed: ${details}`);
  }

  const payload = (await response.json()) as {
    message?: { content?: unknown };
  };
  const raw = payload.message?.content;
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("No content in Ollama response");
  }
  return raw;
}

async function generateWithOpenAI(idea: string, rolesList: string) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const openai = new OpenAI({ apiKey });
  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Idea: ${idea}\n\nRoles that will own this document: ${rolesList}\n\nGenerate the JSON document draft.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("No content in OpenAI response");
  }
  return raw;
}

/** POST /api/generate-draft - Generate structured doc draft from raw idea + roles using LLM */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { idea, roles } = body as { idea: string; roles: string[] };

    if (!idea || !Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { message: "idea (string) and roles (string[]) are required" },
        { status: 400 }
      );
    }

    const rolesList = roles.join(", ");
    const provider = (process.env.LLM_PROVIDER ?? "auto").trim().toLowerCase();
    const errors: string[] = [];
    let raw: string | null = null;

    const tryOllama = provider === "auto" || provider === "ollama";
    const tryOpenAI = provider === "auto" || provider === "openai";

    if (tryOllama) {
      try {
        raw = await generateWithOllama(idea, rolesList);
      } catch (error) {
        errors.push(
          `ollama: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    if (!raw && tryOpenAI) {
      try {
        raw = await generateWithOpenAI(idea, rolesList);
      } catch (error) {
        errors.push(
          `openai: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    if (!raw) {
      const details = errors.length ? ` Details: ${errors.join(" | ")}` : "";
      return NextResponse.json(
        {
          message:
            "No LLM provider is available. Configure Ollama (OLLAMA_MODEL, optional OLLAMA_BASE_URL) or OPENAI_API_KEY." +
            details,
        },
        { status: 503 }
      );
    }

    const parsed = parseDraftPayload(raw);

    return NextResponse.json({
      data: toDraftResponse(parsed, roles),
    });
  } catch (err) {
    console.error("POST /api/generate-draft", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate draft";
    return NextResponse.json(
      { message },
      { status: 500 }
    );
  }
}
