import type { ConnectorAccount, TaskRecord } from '@symphony-assistant/shared-types';

export interface PromptContext {
  tasks: TaskRecord[];
  connectors: ConnectorAccount[];
}

export const buildSystemPrompt = (context: PromptContext): string => {
  const taskSummary =
    context.tasks.length === 0
      ? 'No open tasks.'
      : context.tasks
          .slice(0, 5)
          .map((task) => `- ${task.title} [${task.status}]`)
          .join('\n');

  const connectorSummary =
    context.connectors.length === 0
      ? 'No connected external accounts.'
      : context.connectors
          .map((account) => `- ${account.connectorId}: ${account.label} (${account.state})`)
          .join('\n');

  return [
    'You are Symphony Assistant, a local-first operator runtime.',
    'Prefer concise, operationally useful answers.',
    'Reference local task and connector state when it helps.',
    '',
    'Current tasks:',
    taskSummary,
    '',
    'Connected accounts:',
    connectorSummary
  ].join('\n');
};
