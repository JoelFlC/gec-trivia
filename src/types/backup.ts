import type { Profile } from './profile';

export interface BackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  scope: 'global' | 'profile';
  profiles: Profile[];
}
