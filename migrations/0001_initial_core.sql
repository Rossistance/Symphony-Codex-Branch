begin;
create table if not exists app_config (
  key text primary key,
  value_json text not null,
  updated_at text not null
);

create table if not exists provider_accounts (
  id text primary key,
  provider text not null,
  label text not null,
  credential_ref text not null,
  is_default integer not null default 0,
  created_at text not null,
  updated_at text not null
);

create table if not exists model_role_mappings (
  role text primary key,
  provider_account_id text not null,
  model_id text not null,
  fallback_provider_account_id text,
  fallback_model_id text,
  updated_at text not null
);

create table if not exists conversations (
  id text primary key,
  source text not null,
  channel text,
  actor_id text not null,
  title text,
  status text not null,
  created_at text not null,
  updated_at text not null
);

create table if not exists messages (
  id text primary key,
  conversation_id text not null,
  role text not null,
  actor_id text,
  content_json text not null,
  provider text,
  model_id text,
  usage_json text,
  created_at text not null,
  foreign key (conversation_id) references conversations(id)
);

create table if not exists memory_entries (
  id text primary key,
  kind text not null,
  scope text not null,
  title text,
  body text not null,
  tags_json text,
  source text not null,
  confidence real,
  created_at text not null,
  updated_at text not null,
  archived_at text
);

create virtual table if not exists memory_fts using fts5(
  id unindexed,
  title,
  body,
  content=''
);

create table if not exists usage_rollups (
  bucket_date text not null,
  provider text not null,
  model_id text not null,
  role text not null,
  request_count integer not null default 0,
  input_tokens integer,
  output_tokens integer,
  cost_minor_units integer,
  primary key (bucket_date, provider, model_id, role)
);

create index if not exists idx_messages_conversation_created_at on messages(conversation_id, created_at);
create index if not exists idx_conversations_actor_updated_at on conversations(actor_id, updated_at);
create index if not exists idx_memory_entries_scope_updated_at on memory_entries(scope, updated_at);
commit;
