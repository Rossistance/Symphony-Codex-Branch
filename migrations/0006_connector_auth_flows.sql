begin;
create table if not exists connector_auth_flows (
  id text primary key,
  connector_id text not null,
  state text not null,
  code_verifier text not null,
  requested_scopes_json text not null,
  redirect_uri text not null,
  status text not null,
  expires_at text not null,
  created_at text not null,
  completed_at text
);

create index if not exists idx_connector_auth_flows_status_expires_at on connector_auth_flows(status, expires_at);
commit;
