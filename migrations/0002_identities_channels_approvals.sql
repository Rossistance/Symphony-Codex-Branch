begin;
create table if not exists identities (
  id text primary key,
  kind text not null,
  channel text,
  normalized_handle text not null,
  display_name text,
  first_seen_at text not null,
  last_seen_at text not null
);

create unique index if not exists idx_identities_channel_handle on identities(channel, normalized_handle);

create table if not exists channel_sessions (
  id text primary key,
  channel text not null,
  state text not null,
  session_path text,
  health_json text,
  created_at text not null,
  updated_at text not null
);

create table if not exists identity_approvals (
  id text primary key,
  identity_id text not null,
  channel text not null,
  status text not null,
  approved_by text,
  approved_at text,
  notes text,
  created_at text not null,
  updated_at text not null,
  foreign key (identity_id) references identities(id)
);

create index if not exists idx_identity_approvals_identity_channel on identity_approvals(identity_id, channel);

create table if not exists approval_requests (
  id text primary key,
  request_type text not null,
  actor_id text not null,
  related_tool_execution_id text,
  payload_json text not null,
  status text not null,
  created_at text not null,
  resolved_at text
);

create index if not exists idx_approval_requests_status_created_at on approval_requests(status, created_at);

create table if not exists tool_executions (
  id text primary key,
  request_id text not null,
  conversation_id text,
  actor_id text not null,
  tool_name text not null,
  permission_class text not null,
  parameters_summary_json text,
  status text not null,
  result_summary_json text,
  error_text text,
  started_at text not null,
  finished_at text
);

create index if not exists idx_tool_executions_request_id on tool_executions(request_id);
commit;
