-- VowSpace v1.0 Initial Multi-Tenant Studio Schema
-- Aligned with context/ENDPOINTS.md and context/architecture.md

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Organizations & Membership
-- ---------------------------------------------------------------------------

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  phone text,
  address text,
  gst_number text,
  default_currency text not null default 'USD',
  unit_preference text not null default 'metric' check (unit_preference in ('metric', 'imperial')),
  plan text not null default 'starter',
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('owner', 'admin', 'designer', 'member')),
  display_name text,
  phone text,
  avatar_url text,
  invited_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index if not exists idx_org_members_user on public.organization_members(user_id);

-- Helper functions for Row-Level Security
create or replace function public.is_member(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
      and m.role = any(allowed_roles)
  );
$$;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;

create policy "organizations_select_member"
  on public.organizations for select
  using (public.is_member(id));

create policy "organizations_insert_authenticated"
  on public.organizations for insert
  with check (auth.uid() is not null);

create policy "organizations_update_owner_admin"
  on public.organizations for update
  using (public.has_org_role(id, array['owner', 'admin']));

create policy "org_members_select_member"
  on public.organization_members for select
  using (public.is_member(organization_id));

create policy "org_members_insert_owner_admin"
  on public.organization_members for insert
  with check (
    public.has_org_role(organization_id, array['owner', 'admin'])
    or user_id = auth.uid()
  );

create policy "org_members_update_owner"
  on public.organization_members for update
  using (public.has_org_role(organization_id, array['owner']));

create policy "org_members_delete_owner_admin_or_self"
  on public.organization_members for delete
  using (
    public.has_org_role(organization_id, array['owner', 'admin'])
    or user_id = auth.uid()
  );

-- ---------------------------------------------------------------------------
-- 2. CRM Core (Clients, Projects, Events)
-- ---------------------------------------------------------------------------

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  location text,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  wedding_date date,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  event_date date,
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.events enable row level security;

create policy "clients_member_rw"
  on public.clients for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

create policy "projects_member_rw"
  on public.projects for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

create policy "events_member_rw"
  on public.events for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

-- ---------------------------------------------------------------------------
-- 3. Asset Categories & 3D Asset Catalog
-- ---------------------------------------------------------------------------

create table if not exists public.asset_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null default 0
);

insert into public.asset_categories (slug, name, sort_order) values
  ('mandaps', 'Stages & Mandaps', 1),
  ('florals', 'Florals', 2),
  ('seating', 'Tables & Seating', 3),
  ('lighting', 'Ceiling & Lighting', 4),
  ('entrances', 'Entrances', 5),
  ('backdrops', 'Backdrops & Curtains', 6)
on conflict (slug) do nothing;

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  category_id uuid references public.asset_categories(id) on delete set null,
  name text not null,
  description text,
  status text not null default 'pending' check (status in ('pending', 'ready', 'archived')),
  storage_path text not null,
  thumbnail_path text,
  size_bytes bigint not null default 0,
  width_m numeric(6,2) not null default 1.00,
  depth_m numeric(6,2) not null default 1.00,
  height_m numeric(6,2) not null default 1.00,
  price_usd integer not null default 0,
  triangle_count integer not null default 0,
  shape text not null default 'mandap',
  is_test_asset boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);

create index if not exists idx_assets_org_status on public.assets(organization_id, status);

alter table public.asset_categories enable row level security;
alter table public.assets enable row level security;

create policy "asset_categories_read_authenticated"
  on public.asset_categories for select
  using (auth.uid() is not null);

create policy "assets_select_global_or_member"
  on public.assets for select
  using (
    (organization_id is null and is_test_asset = false)
    or public.is_member(organization_id)
  );

create policy "assets_insert_member"
  on public.assets for insert
  with check (organization_id is not null and public.is_member(organization_id));

create policy "assets_update_member"
  on public.assets for update
  using (organization_id is not null and public.is_member(organization_id));

-- ---------------------------------------------------------------------------
-- 4. Venues, Designs & Scene JSON
-- ---------------------------------------------------------------------------

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  name text not null,
  length_m numeric(6,2) not null check (length_m > 0),
  width_m numeric(6,2) not null check (width_m > 0),
  height_m numeric(6,2) not null check (height_m > 0),
  capacity integer not null default 200,
  is_outdoor_lawn boolean not null default false,
  lighting_preset text not null default 'evening' check (lighting_preset in ('daylight', 'sunset', 'evening')),
  elements_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  venue_id uuid references public.venues(id) on delete set null,
  title text not null,
  version_number integer not null default 1,
  type text not null default 'master' check (type in ('master', 'proposal')),
  status text not null default 'draft' check (status in ('draft', 'shared', 'approved')),
  is_locked boolean not null default false,
  locked_by_user_id uuid,
  lock_expires_at timestamptz,
  scene_graph jsonb not null default '{"schema_version": 1}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.venues enable row level security;
alter table public.designs enable row level security;

create policy "venues_member_rw"
  on public.venues for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

create policy "designs_member_rw"
  on public.designs for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

-- ---------------------------------------------------------------------------
-- 5. Client Share Links & Append-Only Approvals
-- ---------------------------------------------------------------------------

create table if not exists public.client_share_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  design_id uuid not null references public.designs(id) on delete cascade,
  token_hash text not null unique,
  pin_hash text,
  allow_client_color_swap boolean not null default true,
  failed_pin_attempts integer not null default 0,
  pin_locked_until timestamptz,
  expires_at timestamptz not null,
  is_revoked boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  design_id uuid not null references public.designs(id) on delete cascade,
  share_link_id uuid references public.client_share_links(id) on delete set null,
  client_name text not null,
  status text not null check (status in ('approved', 'changes_requested')),
  notes text,
  proposal_scene_graph jsonb,
  ip_address text,
  user_agent text,
  approved_at timestamptz not null default now()
);

alter table public.client_share_links enable row level security;
alter table public.approvals enable row level security;

create policy "share_links_member_rw"
  on public.client_share_links for all
  using (public.is_member(organization_id))
  with check (public.is_member(organization_id));

-- Approvals are append-only: members may read, only backend service role inserts
create policy "approvals_select_member"
  on public.approvals for select
  using (public.is_member(organization_id));

-- ---------------------------------------------------------------------------
-- 6. Private Storage Bucket & RLS (assets/{org_id}/...)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('vowspace-assets', 'vowspace-assets', false)
on conflict (id) do nothing;

create policy "storage_assets_member_read"
  on storage.objects for select
  using (
    bucket_id = 'vowspace-assets'
    and (storage.foldername(name))[1] = 'assets'
    and public.is_member(((storage.foldername(name))[2])::uuid)
  );

create policy "storage_assets_member_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'vowspace-assets'
    and (storage.foldername(name))[1] = 'assets'
    and public.is_member(((storage.foldername(name))[2])::uuid)
  );
