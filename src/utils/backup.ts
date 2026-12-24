import type { BackupPayload } from '../types/backup';
import type { Profile } from '../types/profile';

const MAX_PROFILES = 5;
const MAX_AVATAR_URL_LENGTH = 60_000;

export function buildBackupPayload(profiles: Profile[], scope: 'global' | 'profile'): BackupPayload {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    scope,
    profiles,
  };
}

export function downloadBackupJson(payload: BackupPayload, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function isValidProfile(value: unknown): value is Profile {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  if (typeof p.id !== 'string' || p.id.trim().length === 0) return false;
  if (typeof p.name !== 'string' || p.name.trim().length === 0 || p.name.length > 24) return false;
  if (!p.avatar || typeof p.avatar !== 'object') return false;
  const av = p.avatar as Record<string, unknown>;
  if (av.type === 'preset') {
    if (typeof av.id !== 'string' || !av.id) return false;
  } else if (av.type === 'custom') {
    if (
      typeof av.dataUrl !== 'string' ||
      !av.dataUrl.startsWith('data:image/') ||
      av.dataUrl.length > MAX_AVATAR_URL_LENGTH
    ) {
      return false;
    }
  } else {
    return false;
  }
  if (p.paceMode !== 'kid' && p.paceMode !== 'standard' && p.paceMode !== 'contest') return false;
  if (p.kidTimerLimit !== 'none' && p.kidTimerLimit !== 45) return false;
  if (p.textScale !== 'sm' && p.textScale !== 'md' && p.textScale !== 'lg' && p.textScale !== 'xl') {
    return false;
  }
  if (p.preferredVoiceURI !== undefined && typeof p.preferredVoiceURI !== 'string') {
    return false;
  }
  if (p.ttsRate !== undefined && p.ttsRate !== 'normal' && p.ttsRate !== 'slow') {
    return false;
  }
  if (typeof p.createdAt !== 'number' || !Number.isFinite(p.createdAt)) return false;
  if (!p.questionProgress || typeof p.questionProgress !== 'object') return false;
  if (!p.stats || typeof p.stats !== 'object') return false;
  if (!p.careerRecords || typeof p.careerRecords !== 'object') return false;
  if (!Array.isArray(p.achievements)) return false;
  if (!p.studyCursor || typeof p.studyCursor !== 'object') return false;
  return true;
}

export function parseBackupJson(rawText: string): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'El archivo no tiene formato JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Estructura de respaldo inválida.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    return { ok: false, error: 'Versión de respaldo incompatible.' };
  }
  if (obj.scope !== 'global' && obj.scope !== 'profile') {
    return { ok: false, error: 'Tipo de respaldo no reconocido.' };
  }
  if (!Array.isArray(obj.profiles) || obj.profiles.length === 0) {
    return { ok: false, error: 'El respaldo no contiene perfiles.' };
  }
  if (obj.profiles.length > MAX_PROFILES) {
    return { ok: false, error: `Un respaldo no puede incluir más de ${MAX_PROFILES} perfiles.` };
  }

  for (const item of obj.profiles) {
    if (!isValidProfile(item)) {
      return { ok: false, error: 'Uno de los perfiles del archivo está dañado o incompleto.' };
    }
  }

  return {
    ok: true,
    payload: obj as unknown as BackupPayload,
  };
}
