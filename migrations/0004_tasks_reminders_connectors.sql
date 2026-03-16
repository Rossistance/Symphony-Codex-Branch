begin;
create table if not exists tasks (
  id text primary key,
  title text not null,
  description text,
  status text not null,
  priority text not null,
  due_at text,
  scheduled_at text,
  reminder_at text,
  owner_identity_id text not null,
  source text not null,
  conversation_id text,
  created_at text not null,
  updated_at text not null,
  completed_at text
);

create index if not exists idx_tasks_owner_status_due_at on tasks(owner_identity_id, status, due_at);

create table if not exists task_sync_links (
  id text primary key,
  task_id text not null,
  connector text not null,
  remote_account_id text not null,
  remote_object_type text not null,
  remote_object_id text not null,
  remote_etag text,
  sync_status text not null,
  last_synced_at text,
  foreign key (task_id) references tasks(id)
);

create table if not exists reminders (
  id text primary key,
  task_id text,
  trigger_at text not null,
  delivery_mode text not null,
  delivery_target text,
  status text not null,
  retry_count integer not null default 0,
  created_at text not null,
  delivered_at text,
  foreign key (task_id) references tasks(id)
);

create index if not exists idx_reminders_trigger_status on reminders(trigger_at, status);

create table if not exists connector_accounts (
  id text primary key,
  connector text not null,
  label text not null,
  credential_ref text not null,
  state text not null,
  settings_json text,
  cursor_json text,
  created_at text not null,
  updated_at text not null
);

create index if not exists idx_connector_accounts_connector_state on connector_accounts(connector, state);

create table if not exists connector_events (
  id text primary key,
  connector_account_id text not null,
  event_type text not null,
  remote_id text,
  payload_json text not null,
  received_at text not null,
  foreign key (connector_account_id) references connector_accounts(id)
);

create index if not exists idx_connector_events_account_received_at on connector_events(connector_account_id, received_at);
commit;
