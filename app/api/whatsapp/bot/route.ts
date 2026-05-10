import { NextResponse, type NextRequest } from "next/server";
import {
  type BotReply,
  buildReply,
  findParentContext,
  logBotMessage,
  parseIntent,
  unknownParentReply,
} from "@/lib/whatsapp-bot";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { enforceRateLimit } from "@/lib/quota-middleware";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Inbound WhatsApp webhook for the parent bot. AiSensy and Meta WhatsApp
 * Cloud API both POST a JSON envelope here when a parent messages the
 * school's number. We normalise the payload to { from, text, mediaUrl }
 * then route through the bot.
 *
 * For dev / Postman, you can also POST { phone, text } directly.
 *
 * Webhook verification (GET): Meta requires a hub.challenge echo.
 */

interface NormalisedInbound {
  from: string;
  text: string;
  mediaUrl?: string;
  voice?: boolean;
}

function normalisePayload(body: unknown): NormalisedInbound | null {
  if (!body || typeof body !== "object") return null;

  // Direct shape (used by tests / curl): { phone, text }
  const direct = body as { phone?: string; text?: string; mediaUrl?: string; voice?: boolean };
  if (direct.phone && (direct.text || direct.mediaUrl)) {
    return {
      from: direct.phone,
      text: direct.text ?? "",
      mediaUrl: direct.mediaUrl,
      voice: direct.voice,
    };
  }

  // Meta WhatsApp Cloud API shape
  const meta = body as {
    entry?: Array<{
      changes?: Array<{
        value?: {
          messages?: Array<{
            from?: string;
            text?: { body?: string };
            audio?: { id?: string; mime_type?: string };
            type?: string;
          }>;
        };
      }>;
    }>;
  };
  const m = meta.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (m?.from) {
    return {
      from: m.from,
      text: m.text?.body ?? "",
      voice: m.type === "audio",
      mediaUrl: m.audio?.id ? `whatsapp-media://${m.audio.id}` : undefined,
    };
  }

  // AiSensy webhook shape
  const aiSensy = body as { wa_id?: string; payload?: { message?: string; type?: string; mediaUrl?: string } };
  if (aiSensy.wa_id) {
    return {
      from: aiSensy.wa_id,
      text: aiSensy.payload?.message ?? "",
      voice: aiSensy.payload?.type === "audio",
      mediaUrl: aiSensy.payload?.mediaUrl,
    };
  }

  return null;
}

async function transcribeVoice(mediaUrl: string): Promise<string> {
  // TODO(prod): plug in OpenAI Whisper or Sarvam AI here. For now we log
  // the inbound URL and return an empty string so the bot falls into
  // UNKNOWN and replies with the help menu.
  console.log("[whatsapp-bot] voice received (transcription stubbed):", mediaUrl);
  return "";
}

async function deliverReply(to: string, reply: BotReply): Promise<void> {
  // TODO(prod): if AiSensy is configured, call the interactive-message
  // endpoint with `reply.buttons` mapped to AiSensy's button payload. For
  // now we log so demos can see what would be sent without burning an API
  // call.
  console.log("[whatsapp-bot] outbound", { to, language: reply.language, text: reply.text, buttons: reply.buttons });
}

export async function GET(req: NextRequest) {
  // Meta verification handshake
  const params = req.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ ok: false, error: "verification failed" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  if (!isFeatureEnabled("whatsappBot")) {
    return NextResponse.json({ ok: false, error: "whatsapp bot disabled" }, { status: 404 });
  }

  // Per-school (or per-IP) rate limit so a single bad actor or runaway
  // provider retry can't drown the bot. 240 req/min is plenty for a
  // 1000-parent school.
  const limited = enforceRateLimit(req, { limit: 240, windowMs: 60_000, bucket: "whatsapp-bot" });
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const inbound = normalisePayload(body);
  if (!inbound) {
    return NextResponse.json({ ok: true, ignored: "could not parse payload" });
  }

  let text = inbound.text;
  if (!text && inbound.voice && inbound.mediaUrl) {
    text = await transcribeVoice(inbound.mediaUrl);
  }

  const ctx = findParentContext(inbound.from);
  const intent = parseIntent(text || "");

  // Log inbound
  logBotMessage({
    phone: inbound.from,
    direction: "INBOUND",
    text: text || (inbound.voice ? "[voice message]" : "[empty message]"),
    intent: intent.code,
    language: intent.language,
    parentName: ctx?.parent.name,
    studentNames: ctx?.students.map((s) => s.fullName),
  });

  if (!ctx) {
    const reply = unknownParentReply(intent.language);
    await deliverReply(inbound.from, reply);
    logBotMessage({
      phone: inbound.from,
      direction: "OUTBOUND",
      text: reply.text,
      language: reply.language,
    });
    return NextResponse.json({ ok: true, intent: intent.code, language: intent.language, reply: reply.text });
  }

  const reply = buildReply(intent, ctx);
  await deliverReply(inbound.from, reply);
  logBotMessage({
    phone: inbound.from,
    direction: "OUTBOUND",
    text: reply.text,
    intent: intent.code,
    language: reply.language,
    parentName: ctx.parent.name,
  });

  return NextResponse.json({
    ok: true,
    intent: intent.code,
    language: intent.language,
    reply: reply.text,
    buttons: reply.buttons,
  });
}
