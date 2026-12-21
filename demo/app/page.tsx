import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { TASK_COLUMNS } from "@/lib/tasks";
import { Checklist } from "./checklist";
import { signOut } from "./login/actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  const { data: tasks, error } = await supabase
    .from("maintenance_tasks")
    .select(TASK_COLUMNS)
    .order("next_due_on")
    .order("id");

  return (
    <main>
      <header>
        <h1>Home maintenance</h1>
        <form action={signOut} className="account">
          <span className="muted">{auth.claims.email}</span>
          <button type="submit" className="link">Sign out</button>
        </form>
      </header>
      {error ? (
        <p>Could not load your tasks: {error.message}</p>
      ) : (
        <Checklist tasks={tasks} />
      )}
    </main>
  );
}
