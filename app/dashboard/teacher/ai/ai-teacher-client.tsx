"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ClipboardEdit,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { runAiTask } from "@/app/actions/ai";
import type { AiTask, AiTaskInputs, AiTaskResult, AiTaskType } from "@/lib/ai-assistant";

type TaskDef = {
  type: AiTaskType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  toneIcon: string;
  promptTemplate: string;
};

const TASKS: TaskDef[] = [
  {
    type: "LESSON_PLAN",
    label: "Lesson plan",
    description: "Phase-by-phase plan with timing, differentiation, and homework.",
    icon: GraduationCap,
    tone: "from-blue-500/15 to-blue-500/0",
    toneIcon: "bg-blue-500/15 text-blue-600",
    promptTemplate: "Create a Grade 8 Math lesson plan for Linear Equations, 45-minute period.",
  },
  {
    type: "QUESTION_PAPER",
    label: "Question paper",
    description: "Mixed-difficulty paper with sections, mark totals, answer key.",
    icon: FileText,
    tone: "from-violet-500/15 to-violet-500/0",
    toneIcon: "bg-violet-500/15 text-violet-600",
    promptTemplate: "Grade 9 Science paper, Ch 2, 40 marks, 1.5 hr, mixed difficulty.",
  },
  {
    type: "REPORT_COMMENT",
    label: "Report card comment",
    description: "Personalised, growth-oriented remark — 70–90 words.",
    icon: ClipboardEdit,
    tone: "from-amber-500/15 to-amber-500/0",
    toneIcon: "bg-amber-500/15 text-amber-600",
    promptTemplate: "Average in Math but excellent in sports — needs more focus in class.",
  },
  {
    type: "WORKSHEET",
    label: "Worksheet",
    description: "Printable practice with warm-up, mixed questions, reflection.",
    icon: BookOpen,
    tone: "from-emerald-500/15 to-emerald-500/0",
    toneIcon: "bg-emerald-500/15 text-emerald-600",
    promptTemplate: "Grade 6 English worksheet on tenses, medium difficulty, 8 questions.",
  },
  {
    type: "PARENT_EMAIL",
    label: "Parent email",
    description: "Empathetic, professional email for any situation.",
    icon: Mail,
    tone: "from-rose-500/15 to-rose-500/0",
    toneIcon: "bg-rose-500/15 text-rose-600",
    promptTemplate: "Email to parent of a Grade 7 student with declining grades.",
  },
];

interface ChatTurn {
  id: string;
  taskType: AiTaskType;
  taskLabel: string;
  inputs: AiTaskInputs[AiTaskType];
  result?: AiTaskResult;
  loading: boolean;
}

export function AiTeacherClient() {
  const [activeTask, setActiveTask] = React.useState<TaskDef>(TASKS[0]!);
  const [turns, setTurns] = React.useState<ChatTurn[]>([]);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns]);

  async function submit(inputs: AiTaskInputs[AiTaskType]) {
    const task: AiTask = { type: activeTask.type, inputs } as AiTask;
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setTurns((prev) => [
      ...prev,
      { id, taskType: activeTask.type, taskLabel: activeTask.label, inputs, loading: true },
    ]);
    try {
      const result = await runAiTask(task);
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, result, loading: false } : t)));
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong — try again.");
      setTurns((prev) => prev.filter((t) => t.id !== id));
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Teacher Assistant"
        subtitle="Lesson plans, papers, report cards, worksheets, parent emails — drafted in seconds."
        right={
          <span className="inline-flex items-center gap-1 rounded-full border bg-secondary/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="size-3" />
            Powered by Claude
          </span>
        }
      />

      {/* Task picker */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TASKS.map((t) => (
          <TaskCard key={t.type} task={t} active={t.type === activeTask.type} onClick={() => setActiveTask(t)} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        {/* Form */}
        <aside className="space-y-4 self-start lg:sticky lg:top-4">
          <TaskForm key={activeTask.type} task={activeTask} onSubmit={submit} />
        </aside>

        {/* Chat */}
        <div className="flex h-[640px] flex-col overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
          <div className="border-b bg-secondary/20 px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Wand2 className="size-3" /> Conversation
            </span>
          </div>
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            <AnimatePresence initial={false}>
              {turns.length === 0 && <EmptyState task={activeTask} />}
              {turns.map((t) => (
                <ChatTurn key={t.id} turn={t} />
              ))}
            </AnimatePresence>
          </div>
          <footer className="border-t bg-secondary/20 px-4 py-2 text-[11px] text-muted-foreground">
            Outputs are AI-generated drafts — review before sending.
          </footer>
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, active, onClick }: { task: TaskDef; active: boolean; onClick: () => void }) {
  const Icon = task.icon;
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card p-4 text-left shadow-soft-sm transition-all",
        active && "ring-2 ring-primary/60 shadow-soft-md"
      )}
    >
      {active && (
        <motion.div
          layoutId="task-card-glow"
          className={cn("absolute inset-0 -z-0 bg-gradient-to-br", task.tone)}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
        />
      )}
      <div className="relative">
        <div className={cn("mb-2 grid size-8 place-items-center rounded-lg", task.toneIcon)}>
          <Icon className="size-4" />
        </div>
        <div className="text-sm font-semibold leading-tight">{task.label}</div>
        <div className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{task.description}</div>
      </div>
    </motion.button>
  );
}

function EmptyState({ task }: { task: TaskDef }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-14 text-center">
      <div className={cn("grid size-12 place-items-center rounded-2xl", task.toneIcon)}>
        <task.icon className="size-6" />
      </div>
      <p className="mt-3 text-base font-semibold">Generate a {task.label.toLowerCase()}</p>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        Fill the form on the left and tap Generate. Outputs appear here and stay for the session.
      </p>
      <p className="mt-3 max-w-sm rounded-lg border bg-secondary/30 px-3 py-2 text-[11px] italic text-muted-foreground">
        💡 Try: <span className="not-italic font-medium">{task.promptTemplate}</span>
      </p>
    </motion.div>
  );
}

function ChatTurn({ turn }: { turn: ChatTurn }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-2"
    >
      {/* Teacher request */}
      <div className="flex justify-end">
        <div className="max-w-[78%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-foreground shadow-soft-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wider opacity-80">Request · {turn.taskLabel}</div>
          <pre className="mt-1 max-w-full overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-snug">
            {JSON.stringify(turn.inputs, null, 2)}
          </pre>
        </div>
      </div>

      {/* AI response */}
      <div className="flex justify-start">
        <div className="max-w-[88%] rounded-2xl rounded-bl-sm border bg-card p-3 shadow-soft-sm">
          {turn.loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <ShimmerText />
            </div>
          ) : turn.result ? (
            <ResponseBlock result={turn.result} />
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function ShimmerText() {
  const messages = [
    "Drafting a structured plan…",
    "Balancing question difficulty…",
    "Tuning tone for parents…",
    "Adding rubric and answer key…",
  ];
  const [idx, setIdx] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % messages.length), 1100);
    return () => clearInterval(t);
  }, [messages.length]);
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={idx}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
      >
        {messages[idx]}
      </motion.span>
    </AnimatePresence>
  );
}

function ResponseBlock({ result }: { result: AiTaskResult }) {
  function copy() {
    navigator.clipboard.writeText(result.output);
    toast.success("Copied to clipboard");
  }
  function download() {
    const blob = new Blob([result.output], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {result.title}
        </span>
        <div className="flex items-center gap-2">
          {result.mocked && (
            <Badge variant="outline" className="rounded-full text-[9px]">
              demo
            </Badge>
          )}
          <span className="text-[10px] tabular-nums text-muted-foreground">
            ~{result.approxTokens} tokens · {result.durationMs}ms
          </span>
        </div>
      </div>
      <article className="prose-output">
        <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-foreground">{result.output}</pre>
      </article>
      <div className="mt-3 flex items-center gap-2 border-t pt-2.5">
        <Button variant="outline" size="sm" onClick={copy} className="h-7 gap-1 text-[11px]">
          <Copy className="size-3" /> Copy
        </Button>
        <Button variant="outline" size="sm" onClick={download} className="h-7 gap-1 text-[11px]">
          <Download className="size-3" /> Download .md
        </Button>
      </div>
    </div>
  );
}

// ---------- Forms per task type ----------

function TaskForm({ task, onSubmit }: { task: TaskDef; onSubmit: (inputs: AiTaskInputs[AiTaskType]) => void }) {
  if (task.type === "LESSON_PLAN") return <LessonPlanForm onSubmit={onSubmit} />;
  if (task.type === "QUESTION_PAPER") return <QuestionPaperForm onSubmit={onSubmit} />;
  if (task.type === "REPORT_COMMENT") return <ReportCommentForm onSubmit={onSubmit} />;
  if (task.type === "WORKSHEET") return <WorksheetForm onSubmit={onSubmit} />;
  return <ParentEmailForm onSubmit={onSubmit} />;
}

function FormShell({
  title,
  children,
  onSubmit,
  busy,
}: {
  title: string;
  children: React.ReactNode;
  onSubmit: () => void;
  busy?: boolean;
}) {
  return (
    <form
      className="rounded-2xl border bg-card p-5 shadow-soft-sm"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
      <Button type="submit" size="sm" disabled={busy} className="mt-4 w-full gap-1.5">
        <Wand2 className="size-3.5" />
        {busy ? "Generating…" : "Generate"}
      </Button>
    </form>
  );
}

const SUBJECTS = ["Mathematics", "Science", "English", "Hindi", "Social Studies", "Computer Science", "Physics", "Chemistry", "Biology"];

function LessonPlanForm({ onSubmit }: { onSubmit: (inputs: AiTaskInputs["LESSON_PLAN"]) => void }) {
  const [grade, setGrade] = React.useState(8);
  const [subject, setSubject] = React.useState("Mathematics");
  const [chapter, setChapter] = React.useState("Linear Equations");
  const [duration, setDuration] = React.useState(45);
  const [style, setStyle] = React.useState<AiTaskInputs["LESSON_PLAN"]["learningStyle"]>("mixed");

  return (
    <FormShell
      title="Lesson plan inputs"
      onSubmit={() => onSubmit({ grade, subject, chapter, durationMinutes: duration, learningStyle: style })}
    >
      <FieldRow label="Grade">
        <Select value={String(grade)} onValueChange={(v) => setGrade(Number(v))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Subject">
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Chapter / topic">
        <Input value={chapter} onChange={(e) => setChapter(e.target.value)} />
      </FieldRow>
      <FieldRow label="Duration (minutes)">
        <Input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
      </FieldRow>
      <FieldRow label="Learning style">
        <Select value={style} onValueChange={(v) => setStyle(v as AiTaskInputs["LESSON_PLAN"]["learningStyle"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="lecture">Lecture</SelectItem>
            <SelectItem value="hands-on">Hands-on</SelectItem>
            <SelectItem value="discussion">Discussion</SelectItem>
            <SelectItem value="mixed">Mixed</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
    </FormShell>
  );
}

function QuestionPaperForm({ onSubmit }: { onSubmit: (inputs: AiTaskInputs["QUESTION_PAPER"]) => void }) {
  const [grade, setGrade] = React.useState(9);
  const [subject, setSubject] = React.useState("Science");
  const [chapter, setChapter] = React.useState("Acids, Bases & Salts");
  const [marks, setMarks] = React.useState(40);
  const [duration, setDuration] = React.useState(90);
  const [difficulty, setDifficulty] = React.useState<AiTaskInputs["QUESTION_PAPER"]["difficulty"]>("mixed");
  const [types, setTypes] = React.useState<AiTaskInputs["QUESTION_PAPER"]["questionTypes"]>(["MCQ", "SHORT", "LONG"]);

  function toggleType(t: AiTaskInputs["QUESTION_PAPER"]["questionTypes"][number]) {
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  return (
    <FormShell
      title="Question paper inputs"
      onSubmit={() => onSubmit({ grade, subject, chapter, totalMarks: marks, durationMinutes: duration, difficulty, questionTypes: types })}
    >
      <FieldRow label="Grade">
        <Select value={String(grade)} onValueChange={(v) => setGrade(Number(v))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {[5, 6, 7, 8, 9, 10, 11, 12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Subject">
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Chapter">
        <Input value={chapter} onChange={(e) => setChapter(e.target.value)} />
      </FieldRow>
      <div className="grid grid-cols-2 gap-2">
        <FieldRow label="Total marks">
          <Input type="number" value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
        </FieldRow>
        <FieldRow label="Duration (min)">
          <Input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        </FieldRow>
      </div>
      <FieldRow label="Difficulty">
        <Select value={difficulty} onValueChange={(v) => setDifficulty(v as AiTaskInputs["QUESTION_PAPER"]["difficulty"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
            <SelectItem value="mixed">Mixed</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
      <div>
        <Label className="text-xs">Question types</Label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {(["MCQ", "TRUE_FALSE", "SHORT", "LONG"] as const).map((t) => {
            const on = types.includes(t);
            return (
              <button
                type="button"
                key={t}
                onClick={() => toggleType(t)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  on ? "border-primary/60 bg-primary/10 text-primary" : "bg-secondary/30 text-muted-foreground hover:bg-secondary"
                )}
              >
                {t.replace("_", "/")}
              </button>
            );
          })}
        </div>
      </div>
    </FormShell>
  );
}

function ReportCommentForm({ onSubmit }: { onSubmit: (inputs: AiTaskInputs["REPORT_COMMENT"]) => void }) {
  const [studentName, setStudentName] = React.useState("Aarav Sharma");
  const [grade, setGrade] = React.useState(8);
  const [strengths, setStrengths] = React.useState("Excellent in sports and class participation");
  const [areas, setAreas] = React.useState("Improve focus during Math homework");
  const [tone, setTone] = React.useState<AiTaskInputs["REPORT_COMMENT"]["tone"]>("warm");
  return (
    <FormShell
      title="Report comment inputs"
      onSubmit={() => onSubmit({ studentName, grade, strengths, areasForImprovement: areas, tone })}
    >
      <FieldRow label="Student name">
        <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} />
      </FieldRow>
      <FieldRow label="Grade">
        <Input type="number" value={grade} onChange={(e) => setGrade(Number(e.target.value))} />
      </FieldRow>
      <FieldRow label="Strengths">
        <textarea
          value={strengths}
          onChange={(e) => setStrengths(e.target.value)}
          rows={2}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </FieldRow>
      <FieldRow label="Areas for improvement">
        <textarea
          value={areas}
          onChange={(e) => setAreas(e.target.value)}
          rows={2}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </FieldRow>
      <FieldRow label="Tone">
        <Select value={tone} onValueChange={(v) => setTone(v as AiTaskInputs["REPORT_COMMENT"]["tone"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="warm">Warm</SelectItem>
            <SelectItem value="balanced">Balanced</SelectItem>
            <SelectItem value="direct">Direct</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
    </FormShell>
  );
}

function WorksheetForm({ onSubmit }: { onSubmit: (inputs: AiTaskInputs["WORKSHEET"]) => void }) {
  const [grade, setGrade] = React.useState(6);
  const [subject, setSubject] = React.useState("English");
  const [topic, setTopic] = React.useState("Tenses — past, present, future");
  const [difficulty, setDifficulty] = React.useState<AiTaskInputs["WORKSHEET"]["difficulty"]>("medium");
  const [count, setCount] = React.useState(8);
  return (
    <FormShell
      title="Worksheet inputs"
      onSubmit={() => onSubmit({ grade, subject, topic, difficulty, questionCount: count })}
    >
      <FieldRow label="Grade">
        <Input type="number" value={grade} onChange={(e) => setGrade(Number(e.target.value))} />
      </FieldRow>
      <FieldRow label="Subject">
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Topic">
        <Input value={topic} onChange={(e) => setTopic(e.target.value)} />
      </FieldRow>
      <FieldRow label="Difficulty">
        <Select value={difficulty} onValueChange={(v) => setDifficulty(v as AiTaskInputs["WORKSHEET"]["difficulty"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Question count">
        <Input type="number" value={count} onChange={(e) => setCount(Number(e.target.value))} />
      </FieldRow>
    </FormShell>
  );
}

function ParentEmailForm({ onSubmit }: { onSubmit: (inputs: AiTaskInputs["PARENT_EMAIL"]) => void }) {
  const [studentName, setStudentName] = React.useState("Aarav Sharma");
  const [parentName, setParentName] = React.useState("Mr. Sharma");
  const [purpose, setPurpose] = React.useState<AiTaskInputs["PARENT_EMAIL"]["purpose"]>("DECLINING_GRADES");
  const [tone, setTone] = React.useState<AiTaskInputs["PARENT_EMAIL"]["tone"]>("warm");
  const [extra, setExtra] = React.useState("");
  return (
    <FormShell
      title="Parent email inputs"
      onSubmit={() => onSubmit({ studentName, parentName, purpose, tone, extraContext: extra })}
    >
      <FieldRow label="Student name">
        <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} />
      </FieldRow>
      <FieldRow label="Parent name">
        <Input value={parentName} onChange={(e) => setParentName(e.target.value)} />
      </FieldRow>
      <FieldRow label="Purpose">
        <Select value={purpose} onValueChange={(v) => setPurpose(v as AiTaskInputs["PARENT_EMAIL"]["purpose"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="DECLINING_GRADES">Declining grades</SelectItem>
            <SelectItem value="BEHAVIOUR">Behaviour concern</SelectItem>
            <SelectItem value="ATTENDANCE">Attendance dip</SelectItem>
            <SelectItem value="PRAISE">Praise / positive update</SelectItem>
            <SelectItem value="PTM_INVITE">PTM invitation</SelectItem>
            <SelectItem value="FEE_REMINDER">Fee reminder</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Tone">
        <Select value={tone} onValueChange={(v) => setTone(v as AiTaskInputs["PARENT_EMAIL"]["tone"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="warm">Warm</SelectItem>
            <SelectItem value="formal">Formal</SelectItem>
            <SelectItem value="concerned">Concerned</SelectItem>
          </SelectContent>
        </Select>
      </FieldRow>
      <FieldRow label="Extra context (optional)">
        <textarea
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          rows={2}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="e.g. The student missed three Math classes last week."
        />
      </FieldRow>
    </FormShell>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
