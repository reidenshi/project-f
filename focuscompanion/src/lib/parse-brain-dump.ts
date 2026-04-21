export type BrainDumpPriorityTask = {
  title: string;
  note?: string;
};

export type BrainDumpParsed = {
  calm_line: string;
  priority_tasks: BrainDumpPriorityTask[];
  inbox_tasks: { title: string }[];
};

/**
 * Снимает по возможности оболочки ``` с ответа модели, затем JSON.parse.
 */
export function parseBrainDumpClaudeText(raw: string): BrainDumpParsed | null {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(s);
  if (fence?.[1]) {
    s = fence[1].trim();
  }
  try {
    const data = JSON.parse(s) as unknown;
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      return null;
    }
    const o = data as Record<string, unknown>;
    const calm = o.calm_line;
    const priority = o.priority_tasks;
    const inbox = o.inbox_tasks;
    if (typeof calm !== "string") {
      return null;
    }
    if (!Array.isArray(priority) || !Array.isArray(inbox)) {
      return null;
    }
    const priority_tasks: BrainDumpPriorityTask[] = priority
      .map((p) => {
        if (p === null || typeof p !== "object" || Array.isArray(p)) {
          return null;
        }
        const t = p as Record<string, unknown>;
        if (typeof t.title !== "string") {
          return null;
        }
        const out: BrainDumpPriorityTask = { title: t.title };
        if (t.note != null) {
          if (typeof t.note === "string") {
            out.note = t.note;
          } else {
            return null;
          }
        }
        return out;
      })
      .filter((x): x is BrainDumpPriorityTask => x != null);
    const inbox_tasks = inbox
      .map((item) => {
        if (item === null || typeof item !== "object" || Array.isArray(item)) {
          return null;
        }
        const t = (item as Record<string, unknown>).title;
        if (typeof t !== "string") {
          return null;
        }
        return { title: t };
      })
      .filter((x): x is { title: string } => x != null);
    return {
      calm_line: calm,
      priority_tasks,
      inbox_tasks,
    };
  } catch {
    return null;
  }
}
