import type { ApprovalRequestType, PermissionClass } from '@symphony-assistant/shared-types';

export interface ApprovalIntent {
  requestType: ApprovalRequestType;
  permissionClass?: PermissionClass;
}

export const isApprovalRequired = (intent: ApprovalIntent): boolean =>
  intent.permissionClass === 'approval_required' ||
  intent.requestType === 'email_send' ||
  intent.requestType === 'calendar_mutation' ||
  intent.requestType === 'connector_auth' ||
  intent.requestType === 'skill_install' ||
  intent.requestType === 'shell_command' ||
  intent.requestType === 'file_write' ||
  intent.requestType === 'browser_action';

export const describeApprovalIntent = (intent: ApprovalIntent): string => {
  switch (intent.requestType) {
    case 'email_send':
      return 'Email send';
    case 'calendar_mutation':
      return 'Calendar mutation';
    case 'connector_auth':
      return 'Connector authentication';
    case 'skill_install':
      return 'Skill install';
    case 'shell_command':
      return 'Shell command';
    case 'file_write':
      return 'File write';
    case 'browser_action':
      return 'Browser action';
    case 'identity_pairing':
      return 'Identity pairing';
    case 'tool_execution':
    default:
      return 'Tool execution';
  }
};
