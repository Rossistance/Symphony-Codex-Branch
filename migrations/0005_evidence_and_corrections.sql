begin;
create table if not exists evidence_refs (
  id text primary key,
  request_id text not null,
  kind text not null,
  title text,
  locator text not null,
  snippet text,
  freshness_ts text,
  relevance_score real,
  created_at text not null
);

create index if not exists idx_evidence_refs_request_id on evidence_refs(request_id);

create table if not exists corrections (
  id text primary key,
  request_id text,
  conversation_id text,
  actor_id text not null,
  correction_text text not null,
  correction_kind text not null,
  created_at text not null
);

create index if not exists idx_corrections_conversation_created_at on corrections(conversation_id, created_at);

create table if not exists workflow_evaluations (
  id text primary key,
  workflow_name text not null,
  request_id text,
  score real,
  notes text,
  created_at text not null
);

create table if not exists failure_patterns (
  id text primary key,
  pattern_name text not null,
  summary text not null,
  example_request_ids_json text,
  created_at text not null,
  updated_at text not null
);
commit;
