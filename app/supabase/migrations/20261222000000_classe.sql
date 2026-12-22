-- Grup classe. El navegador no accedeix mai a les taules: només la funció «classe», amb la clau de servei.
create table public.member (
  id text primary key,
  credential text not null unique,
  name text not null check (length(name) between 1 and 60),
  role text not null check (role in ('admin', 'member')),
  active boolean not null default true
);
create unique index one_admin on public.member (role) where role = 'admin';

create table public.material (
  id text primary key,
  owner text not null references public.member (id),
  title text not null,
  code text not null,
  topic text not null,
  author text not null,
  revision integer not null,
  updated bigint not null,
  sha text not null,
  size integer not null,
  filename text not null,
  parts jsonb not null,
  object_key text not null,
  op text not null unique,
  removed boolean not null default false
);
create unique index current_sha on public.material (sha) where not removed;

create table public.contribution (
  id text primary key,
  owner text not null references public.member (id),
  author text not null,
  kind text not null check (kind in ('question', 'date', 'issue', 'service')),
  content jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'removed')),
  updated bigint not null
);
-- md5: el contingut pot superar la mida màxima d’una entrada d’índex.
create unique index contribution_unique on public.contribution (kind, md5(content::text)) where status <> 'removed';

-- Pujades començades. Permet reprendre-les i netejar les que no s’han acabat.
create table public.upload (
  op text primary key,
  owner text not null references public.member (id),
  object_key text not null unique,
  created timestamptz not null default now()
);

alter table public.member enable row level security;
alter table public.material enable row level security;
alter table public.contribution enable row level security;
alter table public.upload enable row level security;
revoke all on public.member, public.material, public.contribution, public.upload from anon, authenticated;
grant select, insert, update, delete on public.member, public.material, public.contribution, public.upload to service_role;

insert into storage.buckets (id, name, public, file_size_limit) values ('classe', 'classe', false, 10485760) on conflict (id) do nothing;
