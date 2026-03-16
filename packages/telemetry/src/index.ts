import type { UsageRollupRecord } from '@symphony-assistant/shared-types';

export interface UsageSummary {
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCostMinorUnits: number;
}

export const summarizeUsage = (rows: UsageRollupRecord[]): UsageSummary =>
  rows.reduce<UsageSummary>(
    (summary, row) => ({
      totalRequests: summary.totalRequests + row.requestCount,
      totalInputTokens: summary.totalInputTokens + row.inputTokens,
      totalOutputTokens: summary.totalOutputTokens + row.outputTokens,
      totalCostMinorUnits: summary.totalCostMinorUnits + row.costMinorUnits
    }),
    {
      totalRequests: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalCostMinorUnits: 0
    }
  );
