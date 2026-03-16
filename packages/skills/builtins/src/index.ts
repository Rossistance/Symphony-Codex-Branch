import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SkillManifest } from '@symphony-assistant/shared-types';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../');
const manifestsDir = path.join(repoRoot, 'skill_manifests', 'json');

export const listBuiltinSkillManifests = (): SkillManifest[] =>
  fs
    .readdirSync(manifestsDir)
    .filter((file) => file.endsWith('.manifest.json'))
    .sort((left, right) => left.localeCompare(right))
    .map((file) => JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as SkillManifest);
