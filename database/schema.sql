-- SPORLA Supabase production schema
-- Run this in Supabase SQL editor, then add NEXT_PUBLIC_SUPABASE_URL,
-- NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY to .env.local.

create extension if not exists "pgcrypto";

insert into storage.buckets (id, name, public)
values ('post-media', 'post-media', true)
on conflict (id) do update set public = true;

create type public.sport_rank as enum (
  'Rookie',
  'Active',
  'Athlete',
  'Warrior',
  'Elite',
  'Legend'
);

create type public.media_type as enum ('image', 'video');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  username text not null unique,
  city text not null default 'Istanbul',
  avatar_url text not null,
  cover_url text not null,
  bio text not null default '',
  verified boolean not null default false,
  online boolean not null default false,
  premium boolean not null default false,
  level integer not null default 1 check (level > 0),
  xp integer not null default 0 check (xp >= 0),
  next_level_xp integer not null default 1000 check (next_level_xp > 0),
  rank public.sport_rank not null default 'Rookie',
  trust_score integer not null default 80 check (trust_score between 0 and 100),
  aura text not null default 'Yeni baslayan enerji',
  sports text[] not null default '{}',
  badges jsonb not null default '[]',
  stats jsonb not null default '{"streak":0,"weeklyWorkouts":0,"calories":0,"kilometers":0,"followers":0,"following":0}',
  onboarding jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  caption text not null check (char_length(caption) <= 2200),
  media_url text not null,
  media_type public.media_type not null default 'image',
  workout jsonb not null default '{}',
  tags text[] not null default '{}',
  likes_count integer not null default 0 check (likes_count >= 0),
  comments_count integer not null default 0 check (comments_count >= 0),
  shares_count integer not null default 0 check (shares_count >= 0),
  visibility text not null default 'public' check (visibility in ('public', 'followers', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_saves (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) <= 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  sport text not null,
  city text not null,
  district text not null,
  starts_at timestamptz not null,
  location geography(point, 4326),
  participant_limit integer not null check (participant_limit > 0),
  level public.sport_rank not null default 'Active',
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.event_participants (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'joined' check (status in ('joined', 'waitlist', 'cancelled')),
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table if not exists public.daily_quests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  target numeric not null check (target > 0),
  reward_xp integer not null default 0,
  reward_coin integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_quests (
  quest_id uuid not null references public.daily_quests(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  progress numeric not null default 0,
  completed boolean not null default false,
  quest_date date not null default current_date,
  primary key (quest_id, user_id, quest_date)
);

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  city text not null,
  sports text[] not null default '{}',
  score integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_seen_at timestamptz,
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text,
  media_url text,
  event_id uuid references public.events(id) on delete set null,
  created_at timestamptz not null default now(),
  check (body is not null or media_url is not null or event_id is not null)
);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid references public.profiles(id) on delete cascade,
  target_post_id uuid references public.posts(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists posts_author_id_idx on public.posts(author_id);
create index if not exists events_city_starts_at_idx on public.events(city, starts_at);
create index if not exists community_members_user_id_idx on public.community_members(user_id);
create index if not exists messages_conversation_created_at_idx on public.messages(conversation_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_saves enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.daily_quests enable row level security;
alter table public.user_quests enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Public posts are readable" on public.posts for select using (visibility = 'public');
create policy "Users create own posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Users update own posts" on public.posts for update using (auth.uid() = author_id);
create policy "Users delete own posts" on public.posts for delete using (auth.uid() = author_id);

create policy "Likes are readable" on public.post_likes for select using (true);
create policy "Users like as self" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "Users unlike as self" on public.post_likes for delete using (auth.uid() = user_id);

create policy "Saves are private readable" on public.post_saves for select using (auth.uid() = user_id);
create policy "Users save as self" on public.post_saves for insert with check (auth.uid() = user_id);
create policy "Users unsave as self" on public.post_saves for delete using (auth.uid() = user_id);

create policy "Comments are readable" on public.comments for select using (true);
create policy "Users comment as self" on public.comments for insert with check (auth.uid() = author_id);
create policy "Users delete own comments" on public.comments for delete using (auth.uid() = author_id);

create policy "Follows are readable" on public.follows for select using (true);
create policy "Users follow as self" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Users unfollow as self" on public.follows for delete using (auth.uid() = follower_id);

create policy "Events are readable" on public.events for select using (true);
create policy "Users create own events" on public.events for insert with check (auth.uid() = organizer_id);
create policy "Organizers update events" on public.events for update using (auth.uid() = organizer_id);

create policy "Participants are readable" on public.event_participants for select using (true);
create policy "Users join as self" on public.event_participants for insert with check (auth.uid() = user_id);
create policy "Users manage own participation" on public.event_participants for update using (auth.uid() = user_id);

create policy "Daily quests are readable" on public.daily_quests for select using (active = true);
create policy "Users read own quest progress" on public.user_quests for select using (auth.uid() = user_id);
create policy "Users update own quest progress" on public.user_quests for all using (auth.uid() = user_id);

create policy "Communities are readable" on public.communities for select using (true);
create policy "Community owners create" on public.communities for insert with check (auth.uid() = owner_id);
create policy "Community members are readable" on public.community_members for select using (true);
create policy "Users join communities as self" on public.community_members for insert with check (auth.uid() = user_id);

create policy "Members read conversations" on public.conversations for select using (
  exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = conversations.id and cm.user_id = auth.uid()
  )
);

create policy "Members read memberships" on public.conversation_members for select using (user_id = auth.uid());
create policy "Members read messages" on public.messages for select using (
  exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = messages.conversation_id and cm.user_id = auth.uid()
  )
);
create policy "Members send messages" on public.messages for insert with check (
  auth.uid() = sender_id and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = messages.conversation_id and cm.user_id = auth.uid()
  )
);

create policy "Users manage own blocks" on public.blocks for all using (auth.uid() = blocker_id);
create policy "Users create reports" on public.reports for insert with check (auth.uid() = reporter_id);

create policy "Public post media is readable" on storage.objects
for select using (bucket_id = 'post-media');

create policy "Authenticated users upload post media" on storage.objects
for insert with check (
  bucket_id = 'post-media' and auth.role() = 'authenticated'
);

create policy "Users update own post media" on storage.objects
for update using (
  bucket_id = 'post-media' and owner = auth.uid()
);

create or replace function public.update_post_like_count()
returns trigger as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set likes_count = greatest(likes_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists post_likes_count_insert on public.post_likes;
create trigger post_likes_count_insert
after insert on public.post_likes
for each row execute function public.update_post_like_count();

drop trigger if exists post_likes_count_delete on public.post_likes;
create trigger post_likes_count_delete
after delete on public.post_likes
for each row execute function public.update_post_like_count();

create or replace function public.update_post_comment_count()
returns trigger as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set comments_count = greatest(comments_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists comments_count_insert on public.comments;
create trigger comments_count_insert
after insert on public.comments
for each row execute function public.update_post_comment_count();

drop trigger if exists comments_count_delete on public.comments;
create trigger comments_count_delete
after delete on public.comments
for each row execute function public.update_post_comment_count();

create or replace function public.update_follow_stats()
returns trigger as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles
    set stats = jsonb_set(stats, '{followers}', to_jsonb(coalesce((stats->>'followers')::int, 0) + 1), true)
    where id = new.following_id;

    update public.profiles
    set stats = jsonb_set(stats, '{following}', to_jsonb(coalesce((stats->>'following')::int, 0) + 1), true)
    where id = new.follower_id;

    return new;
  elsif tg_op = 'DELETE' then
    update public.profiles
    set stats = jsonb_set(stats, '{followers}', to_jsonb(greatest(coalesce((stats->>'followers')::int, 0) - 1, 0)), true)
    where id = old.following_id;

    update public.profiles
    set stats = jsonb_set(stats, '{following}', to_jsonb(greatest(coalesce((stats->>'following')::int, 0) - 1, 0)), true)
    where id = old.follower_id;

    return old;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists follows_stats_insert on public.follows;
create trigger follows_stats_insert
after insert on public.follows
for each row execute function public.update_follow_stats();

drop trigger if exists follows_stats_delete on public.follows;
create trigger follows_stats_delete
after delete on public.follows
for each row execute function public.update_follow_stats();
