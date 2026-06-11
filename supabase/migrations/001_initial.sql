-- 수행 프로젝트
create table if not exists projects (
  id           uuid primary key default gen_random_uuid(),
  week_start   date not null,
  category     text not null check (category in ('개찰', '진행중')),
  seq          int,
  name         text not null,
  director     text,
  submit_date  text,
  present_date text,
  open_date    text,
  fee_billion  numeric(8,2),
  notes        text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- 발주예상 프로젝트
create table if not exists prospect_projects (
  id             uuid primary key default gen_random_uuid(),
  week_start     date not null,
  seq            int,
  name           text,
  client         text,
  director       text,
  budget_billion numeric(8,2),
  expected_month text,
  fee_billion    numeric(8,2),
  notes          text,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- updated_at 자동 갱신 트리거
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_updated_at
  before update on projects
  for each row execute procedure update_updated_at();

create trigger prospect_projects_updated_at
  before update on prospect_projects
  for each row execute procedure update_updated_at();
