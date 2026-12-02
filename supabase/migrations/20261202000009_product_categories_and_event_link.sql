-- CampusConnect - Sprint 5
-- Merchandise categories, optional event link, organizer-only check-in.
--
-- 1. Every product gets a category: apparel, collectibles or accessories.
-- 2. A product can optionally belong to an event (event merchandise).
--    Products without an event are general campus merchandise.
-- 3. Only an event's organizer can check in its attendees (not admins).

begin;

-- Step 1: Product categories.
alter table public.products
    add column category text
        check (category in ('apparel', 'collectibles', 'accessories'));

-- Categorize the existing sample products; anything else defaults to accessories.
update public.products
set category = case
    when name in ('CampusConnect Hoodie', 'CampusConnect T-Shirt') then 'apparel'
    else 'accessories'
end
where category is null;

alter table public.products
    alter column category set not null;

create index products_category_idx
    on public.products (category);


-- Step 2: Optional link to an event.
-- If the event is deleted, the product becomes campus merchandise again.
alter table public.products
    add column event_id uuid
        references public.events (id)
        on delete set null;

create index products_event_id_idx
    on public.products (event_id);


-- Step 3: Only the event's organizer can record attendance.
create or replace function public.set_registration_attendance(
    p_registration_id uuid,
    p_attended boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_event_id uuid;
    v_status text;
begin
    if auth.uid() is null then
        raise exception 'You must be logged in.';
    end if;

    select event_id, status
    into v_event_id, v_status
    from public.registrations
    where id = p_registration_id
    for update;

    if not found then
        raise exception 'Registration not found.';
    end if;

    if not public.owns_event(v_event_id) then
        raise exception 'Only this event''s organizer can manage attendance.';
    end if;

    if v_status <> 'confirmed' then
        raise exception 'Only confirmed registrations can be checked in.';
    end if;

    update public.registrations
    set attended = p_attended
    where id = p_registration_id;

    return true;
end;
$$;

-- The older attendance function from migration 4 gets the same rule,
-- so admins can't use it to bypass the check above.
create or replace function public.set_attendance(p_registration_id uuid, p_attended boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_reg public.registrations;
begin
    select * into v_reg from public.registrations where id = p_registration_id;
    if not found or not public.owns_event(v_reg.event_id) then
        raise exception 'Registration not found';
    end if;
    if v_reg.status <> 'confirmed' then
        raise exception 'Only confirmed registrations can be checked in';
    end if;

    update public.registrations
    set attended = p_attended
    where id = p_registration_id;
end;
$$;

commit;
