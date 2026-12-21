import { supabase } from "@/lib/supabase";
import { TASK_COLUMNS } from "@/lib/tasks";
import { Checklist } from "./checklist";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: tasks, error } = await supabase
    .from("maintenance_tasks")
    .select(TASK_COLUMNS)
    .order("next_due_on")
    .order("id");

  return (
    <main>
      <h1>Home maintenance</h1>
      {error ? (
        <p>Could not load your tasks: {error.message}</p>
      ) : (
        <Checklist tasks={tasks} />
      )}
    </main>
  );
}
