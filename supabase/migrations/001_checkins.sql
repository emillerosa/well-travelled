create table if not exists checkins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  city       text not null,
  country    text not null,
  created_at timestamptz not null default now()
);

alter table checkins enable row level security;

create policy "users can read own checkins"
  on checkins for select
  using (user_id = auth.uid());

create policy "users can insert own checkins"
  on checkins for insert
  with check (user_id = auth.uid());
