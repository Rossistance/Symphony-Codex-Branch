import type { SkillManifest } from '@symphony-assistant/shared-types';

export const assertValidSkillManifest = (manifest: Partial<SkillManifest>): SkillManifest => {
  const required = ['id', 'name', 'version', 'category', 'description', 'useCases', 'tags', 'createdAt', 'updatedAt'];
  for (const field of required) {
    if (!(field in manifest)) {
      throw new Error(`Invalid skill manifest: missing ${field}`);
    }
  }
  return manifest as SkillManifest;
};
