begin;
create table if not exists installed_skills (
  id text primary key,
  name text not null,
  version text not null,
  install_path text not null,
  enabled integer not null default 1,
  manifest_json text not null,
  created_at text not null,
  updated_at text not null
);

create table if not exists skill_runs (
  id text primary key,
  skill_id text not null,
  conversation_id text,
  request_id text not null,
  actor_id text not null,
  status text not null,
  started_at text not null,
  finished_at text,
  foreign key (skill_id) references installed_skills(id)
);

create table if not exists skill_tags (
  skill_id text not null,
  tag text not null,
  primary key (skill_id, tag),
  foreign key (skill_id) references installed_skills(id)
);

create table if not exists skill_examples (
  id text primary key,
  skill_id text not null,
  title text not null,
  input_text text not null,
  expected_behavior text not null,
  foreign key (skill_id) references installed_skills(id)
);

create table if not exists skill_evidence (
  id text primary key,
  skill_id text not null,
  evidence_type text not null,
  summary text not null,
  source_ref text,
  foreign key (skill_id) references installed_skills(id)
);

create index if not exists idx_skill_runs_request_id on skill_runs(request_id);
create index if not exists idx_skill_runs_skill_started_at on skill_runs(skill_id, started_at);
commit;
