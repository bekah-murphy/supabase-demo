"use client";

import { useRef, useState, useSyncExternalStore, useTransition } from "react";
import { addStarterTasks, addTask, completeTask, restoreTask } from "./actions";
import {
  REPEAT_OPTIONS,
  STARTER_TASKS,
  daysBetween,
  dueLabel,
  formatDay,
  localToday,
  repeatLabel,
  type Task,
} from "@/lib/tasks";

const noSubscribe = () => () => {};

type Notice = { text: string; isError?: boolean; undo?: Task };

export function Checklist({ tasks }: { tasks: Task[] }) {
  // "Today" is the visitor's day, which the server can't know.
  const today = useSyncExternalStore(noSubscribe, localToday, () => null);
  const [notice, setNoticeNow] = useState<Notice | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  // Keeps the message in step with the refreshed list after a save.
  const setNotice = (next: Notice | null) =>
    startTransition(() => setNoticeNow(next));
  const form = useRef<HTMLFormElement>(null);

  if (!today) return <p className="muted">Loading your list…</p>;

  const isDone = (t: Task) => !t.interval_months && !!t.last_completed_on;
  const open = tasks.filter((t) => !isDone(t));
  const until = (t: Task) => daysBetween(today, t.next_due_on);
  const groups = [
    { name: "Overdue", tasks: open.filter((t) => until(t) < 0) },
    { name: "Due in the next 30 days", tasks: open.filter((t) => until(t) >= 0 && until(t) <= 30) },
    { name: "Later", tasks: open.filter((t) => until(t) > 30) },
    { name: "Finished", tasks: tasks.filter(isDone) },
  ].filter((g) => g.tasks.length > 0);

  function toggle(task: Task) {
    setBusyId(task.id);
    startTransition(async () => {
      if (isDone(task)) {
        const { error } = await restoreTask(task.id, task.next_due_on, null);
        setNotice(error ? { text: error, isError: true } : null);
        return;
      }
      const { error, task: updated } = await completeTask(task.id, localToday());
      if (error || !updated) {
        setNotice({ text: error ?? "Could not mark it done.", isError: true });
        return;
      }
      setNotice({
        text: updated.interval_months
          ? `“${task.title}” is done. Next due ${formatDay(updated.next_due_on)}.`
          : `“${task.title}” is done.`,
        undo: task,
      });
    });
  }

  function undo(task: Task) {
    setBusyId(null);
    startTransition(async () => {
      const { error } = await restoreTask(task.id, task.next_due_on, task.last_completed_on);
      setNotice(error ? { text: error, isError: true } : null);
    });
  }

  function addStarters() {
    setBusyId(null);
    startTransition(async () => {
      const { error } = await addStarterTasks(localToday());
      setNotice(error ? { text: error, isError: true } : { text: "Added four starter tasks." });
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    // Handled here rather than with `action` so a failed save keeps the input.
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusyId(null);
    startTransition(async () => {
      const { error } = await addTask(data);
      if (error) {
        setNotice({ text: error, isError: true });
        return;
      }
      form.current?.reset();
      setNotice({ text: `Added “${String(data.get("title")).trim()}”.` });
    });
  }

  return (
    <>
      <form ref={form} onSubmit={submit} className="fields add">
        <label className="wide">
          Task
          <input name="title" required maxLength={120} placeholder="Clean the gutters" />
        </label>
        <label>
          Repeats
          <select name="repeat" defaultValue="1">
            {REPEAT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <label>
          First due
          <input name="due" type="date" required defaultValue={today} />
        </label>
        <button type="submit" disabled={pending}>Add task</button>
      </form>

      <div role="status" className={notice?.isError ? "notice error" : "notice"}>
        {notice && <span>{notice.text}</span>}
        {notice?.undo && (
          <button type="button" className="link" disabled={pending} onClick={() => undo(notice.undo!)}>
            Undo
          </button>
        )}
      </div>

      {groups.length === 0 && (
        <div className="empty">
          <p>No tasks yet. Add your first one above, or start with these:</p>
          <p className="muted">{STARTER_TASKS.map((t) => t.title).join(", ")}</p>
          <button type="button" className="link" disabled={pending} onClick={addStarters}>
            Add four starter tasks
          </button>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.name}>
          <h2>{group.name}</h2>
          <ul>
            {group.tasks.map((task) => {
              const done = isDone(task);
              const days = until(task);
              const tone = done ? "" : days < 0 ? "overdue" : days <= 7 ? "soon" : "";
              return (
                <li key={task.id}>
                  <label className="task">
                    <input
                      type="checkbox"
                      checked={pending && busyId === task.id ? !done : done}
                      disabled={pending}
                      onChange={() => toggle(task)}
                    />
                    <span className="body">
                      <span className={done ? "title done" : "title"}>{task.title}</span>
                      <span className="muted">
                        {repeatLabel(task.interval_months)}
                        {task.last_completed_on && ` · Last done ${formatDay(task.last_completed_on)}`}
                      </span>
                    </span>
                    {!done && (
                      <span className="due">
                        <span className={tone}>{dueLabel(today, task.next_due_on)}</span>
                        <span className="muted">{formatDay(task.next_due_on)}</span>
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
