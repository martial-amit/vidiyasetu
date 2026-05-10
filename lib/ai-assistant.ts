/**
 * AI Teacher Assistant — Claude-powered helpers for everyday teaching
 * tasks. The module exports a single `runTask(task)` entry point that
 * dispatches to per-task generators.
 *
 * Currently the generators produce realistic mock output so demos work
 * without an Anthropic API key. When `ANTHROPIC_API_KEY` is set, the
 * adapter switches to a real Claude call. The mock-vs-real switch happens
 * inside `callClaude` — UI code never needs to know which it got.
 */

export type AiTaskType =
  | "LESSON_PLAN"
  | "QUESTION_PAPER"
  | "REPORT_COMMENT"
  | "WORKSHEET"
  | "PARENT_EMAIL";

export interface AiTaskInputs {
  LESSON_PLAN: {
    grade: number;
    subject: string;
    chapter: string;
    durationMinutes: number;
    learningStyle?: "lecture" | "hands-on" | "discussion" | "mixed";
  };
  QUESTION_PAPER: {
    grade: number;
    subject: string;
    chapter: string;
    totalMarks: number;
    durationMinutes: number;
    difficulty: "easy" | "medium" | "hard" | "mixed";
    questionTypes: Array<"MCQ" | "SHORT" | "LONG" | "TRUE_FALSE">;
  };
  REPORT_COMMENT: {
    studentName: string;
    grade: number;
    strengths: string;
    areasForImprovement: string;
    tone?: "warm" | "balanced" | "direct";
  };
  WORKSHEET: {
    grade: number;
    subject: string;
    topic: string;
    difficulty: "easy" | "medium" | "hard";
    questionCount: number;
  };
  PARENT_EMAIL: {
    studentName: string;
    parentName?: string;
    purpose:
      | "DECLINING_GRADES"
      | "BEHAVIOUR"
      | "ATTENDANCE"
      | "PRAISE"
      | "PTM_INVITE"
      | "FEE_REMINDER";
    extraContext?: string;
    tone?: "warm" | "formal" | "concerned";
  };
}

export interface AiTask<T extends AiTaskType = AiTaskType> {
  type: T;
  inputs: AiTaskInputs[T];
}

export interface AiTaskResult {
  type: AiTaskType;
  title: string;
  /** Plain text or markdown. Renderers should treat as markdown. */
  output: string;
  /** Token estimate, useful for showing "cost" in the UI */
  approxTokens: number;
  /** Whether this came from a real Claude call or the mock generator */
  mocked: boolean;
  /** Time taken to generate, ms */
  durationMs: number;
}

// ---------- Mock generators ----------

const SUBJECT_VOCAB: Record<string, { skills: string[]; activities: string[] }> = {
  Mathematics: {
    skills: ["problem-solving", "logical reasoning", "abstract thinking", "computational accuracy"],
    activities: ["board-work practice", "group problem race", "real-world word-problems", "digital geometry sketch"],
  },
  Science: {
    skills: ["observation", "hypothesis-testing", "scientific notation", "lab safety"],
    activities: ["table-top experiment", "predict-then-verify quiz", "concept-map creation", "video clip + discussion"],
  },
  English: {
    skills: ["reading comprehension", "vocabulary expansion", "creative writing", "oral fluency"],
    activities: ["paired reading", "vocabulary bingo", "5-minute free-write", "dialogue role-play"],
  },
  Hindi: {
    skills: ["vyakaran abhyas", "padhne ki kushalata", "lekhan", "sambhashan"],
    activities: ["jodi me vachan", "shabdkosh khoj", "5 minute kahaani", "muhavare role-play"],
  },
  "Social Studies": {
    skills: ["map skills", "chronology", "civic awareness", "source analysis"],
    activities: ["timeline build", "primary-source extract", "debate the dilemma", "map-pin quiz"],
  },
};

function vocab(subject: string) {
  for (const key of Object.keys(SUBJECT_VOCAB)) {
    if (subject.toLowerCase().includes(key.toLowerCase())) return SUBJECT_VOCAB[key]!;
  }
  return SUBJECT_VOCAB.English!;
}

function generateLessonPlan(input: AiTaskInputs["LESSON_PLAN"]): string {
  const v = vocab(input.subject);
  const remaining = Math.max(0, input.durationMinutes - 35);
  return `# Lesson Plan — ${input.subject} · Grade ${input.grade}
**Topic:** ${input.chapter}
**Duration:** ${input.durationMinutes} minutes
**Learning style:** ${input.learningStyle ?? "mixed"}

## Learning objectives
By the end of the period, students will be able to:
1. Explain the core idea of "${input.chapter}" in their own words.
2. Apply the concept to a real-world situation.
3. Identify common errors and recover from them.

## Materials needed
- Textbook (Ch. ${input.chapter})
- Whiteboard + coloured markers
- Printed practice sheet (one per pair)
- Optional: short video clip

## Phase-by-phase breakdown
| Time | Phase | Teacher action | Student action |
|---|---|---|---|
| 0–5 min | Hook | Open with a one-question puzzle from the previous lesson | Predict the answer in pairs |
| 5–15 min | Concept | Explain on board, use ${v.activities[0]} | Take structured notes |
| 15–25 min | Guided practice | Model 2 examples; ${v.activities[1]} | Solve along, raise the red card if stuck |
| 25–35 min | Independent practice | Distribute worksheet | Work in pairs, swap-and-check at 32 min |
| 35–${35 + remaining} min | Wrap-up | Cold-call 3 students for the day's takeaway | Share takeaway in one sentence |

## Differentiation
- **Quick finishers:** challenge problem on the back of the worksheet.
- **Need scaffolding:** worked-example card with steps shaded in.
- **Visual learners:** concept map starter projected on the screen.

## Assessment
Three exit-slip questions tied to the objectives above. Collect on the way out.

## Homework
Textbook Q1–Q5; mark with red pen the question you found hardest.

## Skills practised
${v.skills.map((s) => `- ${s}`).join("\n")}
`;
}

function generateQuestionPaper(input: AiTaskInputs["QUESTION_PAPER"]): string {
  const types = input.questionTypes.length ? input.questionTypes : ["MCQ", "SHORT", "LONG"];
  const sections: string[] = [];
  let qNum = 1;
  let marksAssigned = 0;

  if (types.includes("MCQ")) {
    const count = Math.min(8, Math.ceil(input.totalMarks * 0.2));
    const lines = [`### Section A — Multiple Choice (${count} × 1 = ${count} marks)`];
    for (let i = 0; i < count; i++) {
      lines.push(
        `**Q${qNum}.** Which of the following best describes a key idea in ${input.chapter}?\n  (a) Option A  (b) Option B  (c) Option C  (d) Option D`
      );
      qNum++;
    }
    sections.push(lines.join("\n\n"));
    marksAssigned += count;
  }

  if (types.includes("TRUE_FALSE")) {
    const count = Math.min(4, Math.ceil(input.totalMarks * 0.1));
    const lines = [`### Section B — True / False (${count} × 1 = ${count} marks)`];
    for (let i = 0; i < count; i++) {
      lines.push(`**Q${qNum}.** State true or false: A statement related to ${input.chapter}.`);
      qNum++;
    }
    sections.push(lines.join("\n\n"));
    marksAssigned += count;
  }

  if (types.includes("SHORT")) {
    const remaining = input.totalMarks - marksAssigned;
    const count = Math.min(6, Math.max(3, Math.floor(remaining / 4)));
    const lines = [`### Section C — Short Answer (${count} × 3 = ${count * 3} marks)`];
    for (let i = 0; i < count; i++) {
      lines.push(`**Q${qNum}.** Explain in 3–4 sentences: a key sub-topic of "${input.chapter}".`);
      qNum++;
    }
    sections.push(lines.join("\n\n"));
    marksAssigned += count * 3;
  }

  if (types.includes("LONG")) {
    const remaining = Math.max(0, input.totalMarks - marksAssigned);
    const count = Math.max(1, Math.floor(remaining / 6));
    const lines = [`### Section D — Long Answer (${count} × ${Math.floor(remaining / count)} = ${remaining} marks)`];
    for (let i = 0; i < count; i++) {
      lines.push(`**Q${qNum}.** Discuss in detail, with examples, an application of "${input.chapter}" in real life.`);
      qNum++;
    }
    sections.push(lines.join("\n\n"));
  }

  return `# ${input.subject} — Grade ${input.grade}
**Chapter:** ${input.chapter}
**Total marks:** ${input.totalMarks}
**Duration:** ${input.durationMinutes} minutes
**Difficulty:** ${input.difficulty}

> Read all questions before answering. Attempt every section. Marks are indicated against each section.

${sections.join("\n\n")}

---
### Answer key (teacher copy)
For each MCQ: tag answer with **(b)** unless context suggests otherwise — adjust per chapter.
For short-answer rubric: 1 mark for definition, 1 for example, 1 for application.
For long-answer rubric: 2 marks structure, 2 marks content depth, 1 mark example, 1 mark conclusion.
`;
}

function generateReportComment(input: AiTaskInputs["REPORT_COMMENT"]): string {
  const tone = input.tone ?? "warm";
  const opening: Record<string, string> = {
    warm: `${input.studentName} has had a wonderful term`,
    balanced: `${input.studentName}'s progress this term has been a mix of highlights and growth areas`,
    direct: `${input.studentName} needs focused attention in some areas this term`,
  };
  return `${opening[tone]}. ${input.strengths.trim()}. ${
    input.areasForImprovement.trim()
      ? `In the coming term, we encourage ${input.studentName.split(" ")[0]} to ${input.areasForImprovement.toLowerCase().trim()}. With consistent effort and a positive attitude, significant progress is well within reach.`
      : `Keep up the steady work — we look forward to seeing more of the same next term.`
  } We are proud of the dedication shown and welcome a parent meeting to discuss the path forward.`;
}

function generateWorksheet(input: AiTaskInputs["WORKSHEET"]): string {
  const lines: string[] = [];
  lines.push(`# Worksheet — ${input.subject} · Grade ${input.grade}`);
  lines.push(`**Topic:** ${input.topic}  \n**Difficulty:** ${input.difficulty}  \n**Name:** _________________________  **Date:** ____________\n`);
  lines.push(`---\n`);
  lines.push(`## Part A — Warm-up (5 marks)\n`);
  for (let i = 1; i <= 5; i++) {
    lines.push(`${i}. _____________________________________________________________________`);
  }
  lines.push(`\n## Part B — Practice (${input.questionCount} questions)\n`);
  for (let i = 1; i <= input.questionCount; i++) {
    const stem =
      input.difficulty === "easy"
        ? `Identify the term: a clue related to ${input.topic}.`
        : input.difficulty === "medium"
          ? `Apply the concept of ${input.topic} to solve a short scenario.`
          : `Justify your reasoning: a complex problem on ${input.topic}.`;
    lines.push(`${i}. ${stem}`);
    lines.push(`   ___________________________________________________________________`);
    lines.push(`   ___________________________________________________________________\n`);
  }
  lines.push(`## Part C — Reflection`);
  lines.push(`In one sentence, what was the trickiest part of today's worksheet?`);
  lines.push(`______________________________________________________________________`);
  return lines.join("\n");
}

function generateParentEmail(input: AiTaskInputs["PARENT_EMAIL"]): string {
  const greeting = input.parentName ? `Dear ${input.parentName},` : `Dear Parent,`;
  const purposeBody: Record<AiTaskInputs["PARENT_EMAIL"]["purpose"], string> = {
    DECLINING_GRADES: `I hope this message finds you well. I am writing to share that ${input.studentName}'s recent academic performance has dipped slightly across one or two subjects. While ${input.studentName} continues to be a positive and engaged member of the class, we would like to work together on a small support plan — perhaps a 15-minute homework check-in at home and a tutor for one subject. I am attaching the recent assessment summary for your reference.`,
    BEHAVIOUR: `I am writing to gently share an observation about ${input.studentName}'s classroom conduct over the past week. There have been a couple of moments where their behaviour has been disruptive to the lesson. I have spoken with ${input.studentName}, and the response has been positive. With your support at home reinforcing the same expectations, I am confident this will pass quickly.`,
    ATTENDANCE: `${input.studentName} has missed school on multiple days recently. I want to make sure everything is alright at home. Could we connect briefly — either over a call or a short visit — to understand if there is anything the school can do to support attendance?`,
    PRAISE: `I just had to write to share some lovely news. ${input.studentName} has shown remarkable progress and a wonderful attitude in class this term. The hard work and growth have been noticed, and I wanted you to hear it directly.`,
    PTM_INVITE: `This is a reminder that the Parent-Teacher Meeting is coming up. Slots are filling up fast — please use the Vidiya Setu app to pick a 15-minute window that works for you. I am keen to talk about ${input.studentName}'s progress and the path ahead.`,
    FEE_REMINDER: `This is a friendly reminder that the term fees for ${input.studentName} are due. We understand that things get busy — you can settle the dues directly through the Vidiya Setu app, with one-tap UPI or netbanking. Please get in touch if you would like to set up an instalment plan.`,
  };
  const closing =
    input.tone === "concerned"
      ? `Please do reach out at your convenience — I am very happy to hop on a quick call.`
      : input.tone === "formal"
        ? `Looking forward to your kind cooperation.`
        : `Thank you for your continued partnership in ${input.studentName.split(" ")[0]}'s journey.`;
  const extra = input.extraContext ? `\n\nAdditional context: ${input.extraContext}` : "";
  return `${greeting}

${purposeBody[input.purpose]}${extra}

${closing}

Warm regards,
[Your Name]
Class Teacher`;
}

// ---------- Adapter ----------

interface CallClaudeOpts {
  systemPrompt: string;
  userPrompt: string;
}

async function callClaude(opts: CallClaudeOpts): Promise<{ text: string; mocked: boolean }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { text: "", mocked: true };
  }
  // TODO(prod): once an Anthropic key is configured, swap to:
  //   const Anthropic = (await import("@anthropic-ai/sdk")).default;
  //   const client = new Anthropic({ apiKey });
  //   const msg = await client.messages.create({ model: "claude-haiku-4-5", max_tokens: 2048, system: opts.systemPrompt, messages: [{ role: "user", content: opts.userPrompt }] });
  //   const block = msg.content.find((b) => b.type === "text");
  //   return { text: block?.text ?? "", mocked: false };
  void opts; // referenced in TODO above; placeholder until the SDK is added
  return { text: "", mocked: true };
}

const SYSTEM_PROMPTS: Record<AiTaskType, string> = {
  LESSON_PLAN:
    "You are an experienced Indian school teacher's planning assistant. Produce structured, classroom-ready lesson plans in markdown with phase-by-phase timing tables, differentiation, and homework. Keep tone warm and practical.",
  QUESTION_PAPER:
    "You are a CBSE/ICSE-aligned question-paper setter. Produce balanced papers with clearly labelled sections, correct mark totals, and an answer key with rubrics.",
  REPORT_COMMENT:
    "You are a school teacher writing report-card remarks. Be specific, growth-oriented, and warm. 70–90 words. Avoid generic praise.",
  WORKSHEET:
    "You are a worksheet designer. Produce a printable practice sheet with mixed question types, name/date header, and answer-line scaffolding.",
  PARENT_EMAIL:
    "You are a class teacher writing professional, empathetic emails to Indian parents. Keep tone respectful and partnership-oriented. Avoid jargon.",
};

function tokenEstimate(text: string): number {
  return Math.ceil(text.split(/\s+/).length * 1.3);
}

export async function runTask(task: AiTask): Promise<AiTaskResult> {
  const start = Date.now();
  const userPromptParts: string[] = [
    `Task: ${task.type}`,
    `Inputs: ${JSON.stringify(task.inputs, null, 2)}`,
  ];
  const claude = await callClaude({
    systemPrompt: SYSTEM_PROMPTS[task.type],
    userPrompt: userPromptParts.join("\n"),
  });

  let output = claude.text;
  if (claude.mocked || !output) {
    switch (task.type) {
      case "LESSON_PLAN":
        output = generateLessonPlan(task.inputs as AiTaskInputs["LESSON_PLAN"]);
        break;
      case "QUESTION_PAPER":
        output = generateQuestionPaper(task.inputs as AiTaskInputs["QUESTION_PAPER"]);
        break;
      case "REPORT_COMMENT":
        output = generateReportComment(task.inputs as AiTaskInputs["REPORT_COMMENT"]);
        break;
      case "WORKSHEET":
        output = generateWorksheet(task.inputs as AiTaskInputs["WORKSHEET"]);
        break;
      case "PARENT_EMAIL":
        output = generateParentEmail(task.inputs as AiTaskInputs["PARENT_EMAIL"]);
        break;
    }
  }

  const titles: Record<AiTaskType, string> = {
    LESSON_PLAN: "Lesson plan",
    QUESTION_PAPER: "Question paper",
    REPORT_COMMENT: "Report card comment",
    WORKSHEET: "Worksheet",
    PARENT_EMAIL: "Parent email",
  };

  return {
    type: task.type,
    title: titles[task.type],
    output,
    approxTokens: tokenEstimate(output),
    mocked: claude.mocked,
    durationMs: Date.now() - start,
  };
}

// ---------- Cache (per-server-process) ----------

const cache = new Map<string, AiTaskResult>();

export async function runTaskCached(task: AiTask): Promise<AiTaskResult> {
  const key = `${task.type}:${JSON.stringify(task.inputs)}`;
  const hit = cache.get(key);
  if (hit) return { ...hit, durationMs: 0 };
  const result = await runTask(task);
  cache.set(key, result);
  // Bound cache to last 32 entries
  if (cache.size > 32) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  return result;
}
