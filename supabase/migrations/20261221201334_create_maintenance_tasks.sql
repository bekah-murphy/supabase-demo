create table public.maintenance_tasks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  -- null means a one-time task
  interval_months integer check (interval_months between 1 and 120),
  next_due_on date not null,
  last_completed_on date,
  created_at timestamptz not null default now()
);

-- The app has no sign-in, so the list is shared: anyone with the publishable
-- key can read it, add tasks and mark them done, but not delete or rename them.
alter table public.maintenance_tasks enable row level security;
revoke all on public.maintenance_tasks from anon, authenticated;
grant select on public.maintenance_tasks to anon, authenticated;
grant insert (title, interval_months, next_due_on) on public.maintenance_tasks to anon, authenticated;
grant update (next_due_on, last_completed_on) on public.maintenance_tasks to anon, authenticated;

create policy "Anyone can view tasks" on public.maintenance_tasks
  for select to anon, authenticated using (true);
create policy "Anyone can add tasks" on public.maintenance_tasks
  for insert to anon, authenticated with check (true);
create policy "Anyone can mark tasks done" on public.maintenance_tasks
  for update to anon, authenticated using (true) with check (true);

-- Marks a task done. Repeating tasks are rescheduled from the day they were done.
create function public.complete_maintenance_task(task_id bigint, done_on date)
returns setof public.maintenance_tasks
language sql
security invoker
set search_path = ''
as $$
  update public.maintenance_tasks
  set last_completed_on = done_on,
      next_due_on = case
        when interval_months is null then next_due_on
        else (done_on + make_interval(months => interval_months))::date
      end
  where id = task_id
  returning *;
$$;
revoke execute on function public.complete_maintenance_task(bigint, date) from public;
grant execute on function public.complete_maintenance_task(bigint, date) to anon, authenticated;

insert into public.maintenance_tasks (title, interval_months, next_due_on) values
  ('Test safety alarms', 1, current_date),
  ('Change furnace filter', 3, current_date),
  ('Clean exterior vents', 12, current_date),
  ('Check propane tank', 1, current_date);
