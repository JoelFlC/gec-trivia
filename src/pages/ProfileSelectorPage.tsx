import { Camera, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoGec from '../assets/brand/logo-gec.webp';
import { AppShell } from '../components/layout/AppShell';
import { AvatarView } from '../components/ui/AvatarView';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayModal } from '../components/ui/ClayModal';
import { VoiceSettingsField } from '../components/ui/VoiceSettingsField';
import { PRESET_AVATARS } from '../data/avatars';
import { getGlobalMastery, getRankForPercent } from '../engine/progression';
import { MAX_PROFILES, useAppStore } from '../store/useAppStore';
import type { AvatarConfig, KidTimerLimit, PaceMode, Profile, TextScale, TtsRateMode } from '../types/profile';
import { compressAvatarImage } from '../utils/imageCompressor';

const PACE_OPTIONS: { value: PaceMode; label: string; detail: string }[] = [
  { value: 'kid', label: 'Niño / Relajado', detail: '45s o sin límite' },
  { value: 'standard', label: 'Estándar', detail: '25 segundos' },
  { value: 'contest', label: 'Concurso', detail: '15 segundos' },
];

const TEXT_SCALES: { value: TextScale; label: string }[] = [
  { value: 'sm', label: 'A-' },
  { value: 'md', label: 'A' },
  { value: 'lg', label: 'A+' },
  { value: 'xl', label: 'A++' },
];

export function ProfileSelectorPage() {
  const navigate = useNavigate();
  const profiles = useAppStore((s) => s.profiles);
  const createProfile = useAppStore((s) => s.createProfile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const deleteProfile = useAppStore((s) => s.deleteProfile);
  const selectProfile = useAppStore((s) => s.selectProfile);

  const [managing, setManaging] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Profile | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>({ type: 'preset', id: PRESET_AVATARS[0]!.id });
  const [paceMode, setPaceMode] = useState<PaceMode>('standard');
  const [kidTimerLimit, setKidTimerLimit] = useState<KidTimerLimit>('none');
  const [textScale, setTextScale] = useState<TextScale>('md');
  const [preferredVoiceURI, setPreferredVoiceURI] = useState('');
  const [ttsRate, setTtsRate] = useState<TtsRateMode>('normal');
  const [formError, setFormError] = useState<string | null>(null);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openCreate = () => {
    setEditingProfile(null);
    setName('');
    const presetIdx = profiles.length % PRESET_AVATARS.length;
    setAvatar({ type: 'preset', id: PRESET_AVATARS[presetIdx]!.id });
    setPaceMode('standard');
    setKidTimerLimit('none');
    setTextScale('md');
    setPreferredVoiceURI('');
    setTtsRate('normal');
    setFormError(null);
    setPhotoInfo(null);
    setEditorOpen(true);
  };

  const openEdit = (profile: Profile) => {
    setEditingProfile(profile);
    setName(profile.name);
    setAvatar(profile.avatar);
    setPaceMode(profile.paceMode);
    setKidTimerLimit(profile.kidTimerLimit);
    setTextScale(profile.textScale);
    setPreferredVoiceURI(profile.preferredVoiceURI ?? '');
    setTtsRate(profile.ttsRate ?? 'normal');
    setFormError(null);
    setPhotoInfo(null);
    setEditorOpen(true);
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setCompressing(true);
    setFormError(null);
    setPhotoInfo(null);
    try {
      const result = await compressAvatarImage(file);
      setAvatar({ type: 'custom', dataUrl: result.dataUrl });
      setPhotoInfo(`Foto optimizada a 160×160px (${result.approxKb} KB).`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Escribe un nombre para continuar.');
      return;
    }

    if (editingProfile) {
      updateProfile(editingProfile.id, {
        name: trimmed,
        avatar,
        paceMode,
        kidTimerLimit,
        textScale,
        preferredVoiceURI,
        ttsRate,
      });
      setEditorOpen(false);
      return;
    }

    const res = createProfile({
      name: trimmed,
      avatar,
      paceMode,
      kidTimerLimit,
      textScale,
      preferredVoiceURI,
      ttsRate,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setEditorOpen(false);
    navigate('/');
  };

  return (
    <AppShell hideTopBar maxWidthClass="max-w-3xl">
      <div className="flex flex-col items-center pt-6 pb-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <img
            src={logoGec}
            alt="GEC — Guerreros Escogidos por Cristo"
            decoding="async"
            className="h-28 w-28 sm:h-32 sm:w-32 object-contain"
          />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E3A8A]">
            {profiles.length === 0 ? 'Crea tu primer perfil' : '¿Quién juega hoy?'}
          </h1>
          <p className="max-w-md text-base font-semibold text-[#475569]">
            Guarda tu progreso, coronas y fallos en este dispositivo ({profiles.length}/{MAX_PROFILES} perfiles).
          </p>
        </div>

        <div className="grid w-full grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {profiles.map((profile) => {
            const mastery = getGlobalMastery(profile);
            const rank = getRankForPercent(mastery.percent);
            return (
              <div key={profile.id} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (managing) {
                      openEdit(profile);
                    } else {
                      selectProfile(profile.id);
                      navigate('/');
                    }
                  }}
                  className="clay-interactive clay-surface flex w-full flex-col items-center gap-2.5 rounded-[26px] p-4 text-center cursor-pointer min-h-[178px] justify-center"
                >
                  <AvatarView
                    avatar={profile.avatar}
                    name={profile.name}
                    size={76}
                    ringColor={rank.color}
                  />
                  <div className="min-w-0 w-full space-y-0.5">
                    <p className="truncate font-display text-lg font-bold text-[#1E293B]">
                      {profile.name}
                    </p>
                    <p className="text-xs font-bold" style={{ color: rank.color }}>
                      {rank.name}
                    </p>
                    <p className="tabular-nums text-xs font-semibold text-[#64748B]">
                      {mastery.percent}% dominado
                    </p>
                  </div>
                </button>

                {managing && (
                  <div className="absolute right-2 top-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(profile)}
                      aria-label={`Editar perfil ${profile.name}`}
                      className="clay-interactive inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1E3A8A] border-2 border-white cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(profile)}
                      aria-label={`Eliminar perfil ${profile.name}`}
                      className="clay-interactive inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B] border-2 border-white cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {profiles.length < MAX_PROFILES && (
            <button
              type="button"
              onClick={openCreate}
              className="clay-interactive flex flex-col items-center justify-center gap-2 rounded-[26px] border-2 border-dashed border-[#94A3B8] bg-[#FFFDF9]/70 p-4 text-center cursor-pointer min-h-[178px]"
            >
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
                <Plus className="h-8 w-8" strokeWidth={2.8} />
              </span>
              <span className="font-display text-base font-bold text-[#1E3A8A]">
                Nuevo perfil
              </span>
              <span className="tabular-nums text-xs font-semibold text-[#64748B]">
                {profiles.length}/{MAX_PROFILES} creados
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {profiles.length > 0 && (
            <ClayButton
              variant={managing ? 'primary' : 'secondary'}
              onClick={() => setManaging((v) => !v)}
            >
              {managing ? 'Listo' : 'Administrar perfiles'}
            </ClayButton>
          )}
          <ClayButton variant="secondary" onClick={() => navigate('/documento')}>
            Leer cuestionario
          </ClayButton>
        </div>

        {profiles.length >= MAX_PROFILES && (
          <ClayCard soft className="px-4 py-2.5 text-center text-sm font-semibold text-[#475569]">
            Alcanzaste el límite de {MAX_PROFILES} perfiles locales. Para crear otro, elimina uno desde «Administrar perfiles».
          </ClayCard>
        )}
      </div>

      {/* Editor Modal */}
      <ClayModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingProfile ? 'Editar perfil' : 'Nuevo perfil'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* Avatar preview + photo upload */}
          <div className="flex flex-col items-center gap-3">
            <AvatarView avatar={avatar} name={name || 'Nuevo'} size={88} ringColor="#F59E0B" />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handlePhotoUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="clay-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DBEAFE] px-4 text-sm font-bold text-[#1E3A8A] border border-[#93C5FD] cursor-pointer"
            >
              {compressing ? <Camera className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
              {compressing ? 'Optimizando foto...' : 'Subir foto propia'}
            </button>
            {photoInfo && (
              <p className="text-xs font-bold text-[#047857]">{photoInfo}</p>
            )}
          </div>

          {/* Preset Avatars */}
          <div>
            <p className="mb-2 text-sm font-bold text-[#334155]">O elige un avatar</p>
            <div className="grid grid-cols-4 gap-2.5">
              {PRESET_AVATARS.map((item) => {
                const selected = avatar.type === 'preset' && avatar.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAvatar({ type: 'preset', id: item.id });
                      setPhotoInfo(null);
                    }}
                    className={[
                      'clay-interactive flex flex-col items-center gap-1 rounded-[18px] p-2 border-2 cursor-pointer',
                      selected
                        ? 'bg-[#DBEAFE] border-[#2563EB]'
                        : 'bg-[#FFF8EE] border-[#E7D8C3]',
                    ].join(' ')}
                    aria-label={item.label}
                  >
                    <AvatarView avatar={{ type: 'preset', id: item.id }} size={48} />
                    <span className="text-[11px] font-bold text-[#334155] truncate max-w-full">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-bold text-[#334155]">
              Nombre
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Sofía, Daniel, Abuelo José"
              className="w-full min-h-[54px] rounded-[18px] border-2 border-[#CBD5E1] bg-white px-4 text-base font-bold text-[#1E293B] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Pace Mode */}
          <div>
            <p className="mb-2 text-sm font-bold text-[#334155]">Ritmo de tiempo</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PACE_OPTIONS.map((opt) => {
                const active = paceMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPaceMode(opt.value)}
                    className={[
                      'clay-interactive rounded-[18px] p-3 text-left border-2 cursor-pointer min-h-[56px]',
                      active
                        ? 'bg-[#2563EB] text-white border-[#1E40AF]'
                        : 'bg-[#FFF8EE] text-[#1E293B] border-[#E7D8C3]',
                    ].join(' ')}
                  >
                    <p className="font-display text-sm font-bold leading-tight">{opt.label}</p>
                    <p className="text-xs font-semibold opacity-90 mt-0.5">{opt.detail}</p>
                  </button>
                );
              })}
            </div>

            {paceMode === 'kid' && (
              <div className="mt-2.5 flex gap-2">
                {(['none', 45] as const).map((limit) => {
                  const active = kidTimerLimit === limit;
                  return (
                    <button
                      key={String(limit)}
                      type="button"
                      onClick={() => setKidTimerLimit(limit)}
                      className={[
                        'clay-interactive flex-1 min-h-[46px] rounded-full text-sm font-bold border-2 cursor-pointer',
                        active
                          ? 'bg-[#FEF3C7] text-[#78350F] border-[#F59E0B]'
                          : 'bg-white text-[#475569] border-[#E7D8C3]',
                      ].join(' ')}
                    >
                      {limit === 'none' ? 'Sin límite' : '45 segundos'}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Text Scale */}
          <div>
            <p className="mb-2 text-sm font-bold text-[#334155]">Tamaño de texto</p>
            <div className="grid grid-cols-4 gap-2">
              {TEXT_SCALES.map((opt) => {
                const active = textScale === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTextScale(opt.value)}
                    className={[
                      'clay-interactive min-h-[48px] rounded-[16px] font-display font-bold border-2 cursor-pointer',
                      active
                        ? 'bg-[#F59E0B] text-[#451A03] border-[#B45309]'
                        : 'bg-[#FFF8EE] text-[#1E293B] border-[#E7D8C3]',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice / TTS settings */}
          <div className="rounded-[20px] bg-[#FFF8EE] p-3.5 border border-[#E7D8C3]">
            <VoiceSettingsField
              preferredVoiceURI={preferredVoiceURI}
              ttsRate={ttsRate}
              onChangeVoiceURI={setPreferredVoiceURI}
              onChangeRate={setTtsRate}
            />
          </div>

          {formError && (
            <p role="alert" className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-sm font-bold text-[#991B1B]">
              {formError}
            </p>
          )}

          <div className="flex gap-2.5 pt-1">
            <ClayButton variant="secondary" fullWidth onClick={() => setEditorOpen(false)}>
              Cancelar
            </ClayButton>
            <ClayButton type="submit" variant="primary" fullWidth>
              {editingProfile ? 'Guardar cambios' : 'Crear perfil'}
            </ClayButton>
          </div>
        </form>
      </ClayModal>

      {/* Delete Confirmation Modal */}
      <ClayModal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Eliminar perfil"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-base font-semibold text-[#334155]">
              ¿Seguro que deseas eliminar el perfil de <strong>{confirmDelete.name}</strong>? Se perderán sus coronas, récords y progreso local.
            </p>
            <div className="flex gap-2.5">
              <ClayButton variant="secondary" fullWidth onClick={() => setConfirmDelete(null)}>
                Cancelar
              </ClayButton>
              <ClayButton
                variant="danger"
                fullWidth
                onClick={() => {
                  deleteProfile(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Eliminar
              </ClayButton>
            </div>
          </div>
        )}
      </ClayModal>
    </AppShell>
  );
}
