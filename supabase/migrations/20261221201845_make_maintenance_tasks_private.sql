-- Tasks now belong to the person who added them. The sample rows from the first
-- migration have no owner; the app offers them to each new account instead.
delete from public.maintenance_tasks
where title in ('Test safety alarms', 'Change furnace filter', 'Clean exterior vents', 'Check propane tank')
  and last_completed_on is null;

alter table public.maintenance_tasks
  add column user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade;
create index maintenance_tasks_user_id_idx on public.maintenance_tasks (user_id);

drop policy "Anyone can view tasks" on public.maintenance_tasks;
drop policy "Anyone can add tasks" on public.maintenance_tasks;
drop policy "Anyone can mark tasks done" on public.maintenance_tasks;

-- Signed-out visitors get no access at all. Column-level grants need revoking
-- by column.
revoke all on public.maintenance_tasks from anon;
revoke insert (title, interval_months, next_due_on) on public.maintenance_tasks from anon;
revoke update (next_due_on, last_completed_on) on public.maintenance_tasks from anon;
revoke execute on function public.complete_maintenance_task(bigint, date) from anon;

create policy "People can view their own tasks" on public.maintenance_tasks
  for select to authenticated using (user_id = (select auth.uid()));
create policy "People can add their own tasks" on public.maintenance_tasks
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "People can mark their own tasks done" on public.maintenance_tasks
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
