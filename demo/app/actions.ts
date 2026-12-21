"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase";
import { STARTER_TASKS, TASK_COLUMNS, type Task } from "@/lib/tasks";

type Result = { error?: string; task?: Task };

export async function addTask(formData: FormData): Promise<Result> {
  const title = String(formData.get("title") ?? "").trim();
  const repeat = String(formData.get("repeat") ?? "");
  const due = String(formData.get("due") ?? "");

  if (!title) return { error: "Enter a task name." };
  if (!due) return { error: "Choose a due date." };

  const supabase = await createClient();
  const { error } = await supabase.from("maintenance_tasks").insert({
    title,
    interval_months: repeat ? Number(repeat) : null,
    next_due_on: due,
  });
  if (error) return { error: `Could not add the task: ${error.message}` };

  revalidatePath("/");
  return {};
}

export async function addStarterTasks(dueOn: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("maintenance_tasks")
    .insert(STARTER_TASKS.map((task) => ({ ...task, next_due_on: dueOn })));
  if (error) return { error: `Could not add the tasks: ${error.message}` };

  revalidatePath("/");
  return {};
}

export async function completeTask(id: number, doneOn: string): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("complete_maintenance_task", { task_id: id, done_on: doneOn })
    .select(TASK_COLUMNS)
    .single();
  if (error) return { error: `Could not mark it done: ${error.message}` };

  revalidatePath("/");
  return { task: data as Task };
}

// Puts a task's dates back to what they were before it was marked done.
export async function restoreTask(
  id: number,
  nextDueOn: string,
  lastCompletedOn: string | null
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("maintenance_tasks")
    .update({ next_due_on: nextDueOn, last_completed_on: lastCompletedOn })
    .eq("id", id);
  if (error) return { error: `Could not undo: ${error.message}` };

  revalidatePath("/");
  return {};
}
