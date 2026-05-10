"use client";

import * as React from "react";

// Minimal Web Speech API typings — TS lib doesn't ship these by default.
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): { transcript: string; confidence: number };
  [index: number]: { transcript: string; confidence: number };
}
interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
}

// Hindi/Indian-English number words → digits. Covers the realistic vocabulary
// a teacher actually says when calling roll: "ek do teen, panch absent".
const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  // Hindi
  shunya: 0, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6,
  saat: 7, aath: 8, nau: 9, das: 10, gyarah: 11, baarah: 12, terah: 13, chaudah: 14,
  pandrah: 15, solah: 16, satrah: 17, atharah: 18, unnis: 19, bees: 20, ikkis: 21, baais: 22,
  teis: 23, chaubis: 24, pachees: 25, chhabees: 26, sattais: 27, atthais: 28, untees: 29, tees: 30,
  ektees: 31, battees: 32, taintees: 33, chautees: 34, paintees: 35, chhattees: 36, saintees: 37,
  artees: 38, untalees: 39, chalees: 40, ektalees: 41, byalees: 42, taintalees: 43, chavalees: 44,
  paintalees: 45, chhayalees: 46, saintalees: 47, artalees: 48, unchaas: 49, pachaas: 50,
};

export type VoiceAction = "PRESENT" | "ABSENT" | "LATE";

export interface VoiceCommand {
  rollNo: number;
  action: VoiceAction;
}

/** Pulls a leading verb out — defaults remain "ABSENT" (most common command). */
function detectAction(transcript: string): VoiceAction {
  const t = transcript.toLowerCase();
  if (/\b(present|haazir|hazir|aaye|aaya|aayi)\b/.test(t)) return "PRESENT";
  if (/\b(late|der|deri)\b/.test(t)) return "LATE";
  return "ABSENT";
}

function extractRollNumbers(transcript: string): number[] {
  const t = transcript.toLowerCase().replace(/[,.;!?]/g, " ");
  const out: number[] = [];
  const tokens = t.split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    if (/^\d{1,3}$/.test(tok)) {
      out.push(parseInt(tok, 10));
    } else if (tok in NUMBER_WORDS) {
      out.push(NUMBER_WORDS[tok]!);
    }
  }
  return out;
}

export function parseVoiceTranscript(transcript: string): VoiceCommand[] {
  const action = detectAction(transcript);
  const numbers = extractRollNumbers(transcript);
  return numbers.map((n) => ({ rollNo: n, action }));
}

interface VoiceState {
  supported: boolean;
  listening: boolean;
  interim: string;
  error: string | null;
}

export function useVoiceAttendance(onCommand: (cmd: VoiceCommand) => void) {
  const [state, setState] = React.useState<VoiceState>({
    supported: false,
    listening: false,
    interim: "",
    error: null,
  });

  const recognitionRef = React.useRef<SpeechRecognitionInstance | null>(null);
  const onCommandRef = React.useRef(onCommand);
  React.useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: { new (): SpeechRecognitionInstance };
      webkitSpeechRecognition?: { new (): SpeechRecognitionInstance };
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setState((s) => ({ ...s, supported: false }));
      return;
    }
    setState((s) => ({ ...s, supported: true }));
  }, []);

  const start = React.useCallback(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: { new (): SpeechRecognitionInstance };
      webkitSpeechRecognition?: { new (): SpeechRecognitionInstance };
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
    }

    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const result = ev.results[i]!;
        const transcript = result[0]!.transcript;
        if (result.isFinal) {
          const cmds = parseVoiceTranscript(transcript);
          for (const c of cmds) onCommandRef.current(c);
          interim = "";
        } else {
          interim += transcript;
        }
      }
      setState((s) => ({ ...s, interim }));
    };

    rec.onerror = (ev) => {
      setState((s) => ({ ...s, error: ev.error, listening: false }));
    };

    rec.onend = () => {
      setState((s) => ({ ...s, listening: false, interim: "" }));
    };

    try {
      rec.start();
      recognitionRef.current = rec;
      setState((s) => ({ ...s, listening: true, error: null }));
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message, listening: false }));
    }
  }, []);

  const stop = React.useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
    }
    setState((s) => ({ ...s, listening: false }));
  }, []);

  React.useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  return { ...state, start, stop };
}
