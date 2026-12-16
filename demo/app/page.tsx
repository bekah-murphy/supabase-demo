import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: todos, error } = await supabase
    .from("todos")
    .select("id, title")
    .order("id");

  return (
    <main style={{ maxWidth: 560, margin: "4rem auto", padding: "0 1rem" }}>
      <h1>Supabase connection test</h1>
      {error ? (
        <p>Could not read todos: {error.message}</p>
      ) : todos && todos.length > 0 ? (
        <ul>
          {todos.map((t) => (
            <li key={t.id}>{t.title}</li>
          ))}
        </ul>
      ) : (
        <p>Connected, but the todos table has no rows yet.</p>
      )}
    </main>
  );
}
