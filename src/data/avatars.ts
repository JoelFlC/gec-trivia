import type { CharacterId } from '../types/quiz';

export interface PresetAvatarDef {
  id: string;
  label: string;
  bgColor: string;
  accentColor: string;
  motif:
    | 'lamb'
    | 'lion'
    | 'dove'
    | 'scroll'
    | 'shield'
    | 'lamp'
    | 'char-jose'
    | 'char-moises'
    | 'char-josue'
    | 'char-elias'
    | 'char-eliseo'
    | 'char-jeremias';
  characterId?: CharacterId;
}

export const PRESET_AVATARS: readonly PresetAvatarDef[] = [
  { id: 'av-lamb', label: 'Corderito', bgColor: '#DBEAFE', accentColor: '#2563EB', motif: 'lamb' },
  { id: 'av-lion', label: 'León noble', bgColor: '#FEF3C7', accentColor: '#D97706', motif: 'lion' },
  { id: 'av-dove', label: 'Paloma', bgColor: '#D1FAE5', accentColor: '#059669', motif: 'dove' },
  { id: 'av-scroll', label: 'Pergamino', bgColor: '#EDE9FE', accentColor: '#7C3AED', motif: 'scroll' },
  { id: 'av-shield', label: 'Escudo', bgColor: '#FEE2E2', accentColor: '#DC2626', motif: 'shield' },
  { id: 'av-lamp', label: 'Lámpara', bgColor: '#FFEDD5', accentColor: '#EA580C', motif: 'lamp' },
  { id: 'av-jose', label: 'José', bgColor: '#FEF3C7', accentColor: '#D97706', motif: 'char-jose', characterId: 'jose' },
  { id: 'av-moises', label: 'Moisés', bgColor: '#DBEAFE', accentColor: '#2563EB', motif: 'char-moises', characterId: 'moises' },
];

export const VERSUS_COLORS: readonly string[] = [
  '#2563EB',
  '#DC2626',
  '#047857',
  '#B45309',
  '#7C3AED',
  '#C2410C',
];

export function getPresetAvatar(id: string): PresetAvatarDef {
  return PRESET_AVATARS.find((a) => a.id === id) ?? PRESET_AVATARS[0]!;
}
