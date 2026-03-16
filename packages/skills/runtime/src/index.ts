import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { assertValidSkillManifest } from '@symphony-assistant/skills-sdk';
import type { SkillManifest, SkillRecord } from '@symphony-assistant/shared-types';
import type { SymphonyStorage } from '@symphony-assistant/storage';

export class SkillRegistry {
  constructor(private readonly storage: SymphonyStorage) {}

  syncBuiltins(manifests: SkillManifest[]): SkillRecord[] {
    this.storage.ensureSeed(manifests);
    return this.storage.listSkills();
  }

  installFromFile(sourcePath: string): SkillRecord {
    const manifest = assertValidSkillManifest(JSON.parse(fs.readFileSync(sourcePath, 'utf8')) as Partial<SkillManifest>);
    const now = new Date().toISOString();
    return this.storage.installSkill({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      enabled: true,
      installPath: path.resolve(sourcePath),
      manifest,
      createdAt: now,
      updatedAt: now
    });
  }

  installBuiltin(manifest: SkillManifest): SkillRecord {
    const now = new Date().toISOString();
    return this.storage.installSkill({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      enabled: manifest.enabledByDefault,
      installPath: `builtin:${manifest.id}`,
      manifest,
      createdAt: now,
      updatedAt: now
    });
  }

  list(): SkillRecord[] {
    return this.storage.listSkills();
  }

  setEnabled(skillId: string, enabled: boolean): SkillRecord | undefined {
    return this.storage.setSkillEnabled(skillId, enabled);
  }

  createAuditRun(skillId: string, requestId: string, actorId: string, conversationId?: string) {
    const now = new Date().toISOString();
    this.storage.db
      .prepare(
        `insert into skill_runs(id, skill_id, conversation_id, request_id, actor_id, status, started_at, finished_at)
         values(@id, @skillId, @conversationId, @requestId, @actorId, @status, @startedAt, @finishedAt)`
      )
      .run({
        id: randomUUID(),
        skillId,
        conversationId: conversationId ?? null,
        requestId,
        actorId,
        status: 'started',
        startedAt: now,
        finishedAt: null
      });
  }
}
