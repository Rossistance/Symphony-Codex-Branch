export interface MemoryEntryInput {
  title?: string;
  body: string;
  scope?: string;
  tags?: string[];
}

export const buildMemoryEntry = (input: MemoryEntryInput) => ({
  kind: 'note',
  scope: input.scope ?? 'owner',
  title: input.title,
  body: input.body,
  tags: input.tags ?? [],
  source: 'runtime'
});
