begin;

-- Create the event reminders table.
create table public.event_reminders (
    id uuid primary key default gen_random_uuid(),

    registration_id uuid not null unique
        references public.registrations(id)
        on delete cascade,

    event_id uuid not null
        references public.events(id)
        on delete cascade,

    user_id uuid not null
        references public.profiles(id)
        on delete cascade,

    offset_minutes integer not null
        check (offset_minutes in (60, 1440, 4320)),

    remind_at timestamptz not null,
    sent_at timestamptz,
    created_at timestamptz not null default now()
);

-- Improve reminder lookup performance.
create index event_reminders_user_id_idx
    on public.event_reminders(user_id);

create index event_reminders_remind_at_idx
    on public.event_reminders(remind_at);

-- Enable row-level security.
alter table public.event_reminders
    enable row level security;

-- Allow users to view their own reminders.
create policy "Users can view own reminders"
on public.event_reminders
for select
to authenticated
using (user_id = auth.uid());

-- Allow reminders for valid personal registrations.
create policy "Users can create own reminders"
on public.event_reminders
for insert
to authenticated
with check (
    user_id = auth.uid()
    and remind_at > now()
    and exists (
        select 1
        from public.registrations r
        join public.events e on e.id = r.event_id
        where r.id = event_reminders.registration_id
        and r.user_id = auth.uid()
        and r.event_id = event_reminders.event_id
        and r.status = 'confirmed'
        and e.status = 'published'
        and event_reminders.remind_at =
            e.starts_at - make_interval(
                mins => event_reminders.offset_minutes
            )
    )
);

-- Allow users to change their own reminders.
create policy "Users can update own reminders"
on public.event_reminders
for update
to authenticated
using (user_id = auth.uid())
with check (
    user_id = auth.uid()
    and remind_at > now()
    and exists (
        select 1
        from public.registrations r
        join public.events e on e.id = r.event_id
        where r.id = event_reminders.registration_id
        and r.user_id = auth.uid()
        and r.event_id = event_reminders.event_id
        and r.status = 'confirmed'
        and e.status = 'published'
        and event_reminders.remind_at =
            e.starts_at - make_interval(
                mins => event_reminders.offset_minutes
            )
    )
);

-- Allow users to remove their own reminders.
create policy "Users can delete own reminders"
on public.event_reminders
for delete
to authenticated
using (user_id = auth.uid());

-- Restrict database permissions.
revoke all on public.event_reminders
from public, anon, authenticated;

grant select, insert, update, delete
on public.event_reminders
to authenticated;

grant all on public.event_reminders
to service_role;

commit;