import { PlusSquare, Share } from 'lucide-react';
import logoGec from '../../assets/brand/logo-gec.webp';
import { ClayButton } from './ClayButton';
import { ClayModal } from './ClayModal';

interface InstallPwaModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallPwaModal({ open, onClose }: InstallPwaModalProps) {
  return (
    <ClayModal open={open} onClose={onClose} title="Instalar en tu iPhone o iPad">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[20px] bg-[#DBEAFE] p-3.5">
          <img src={logoGec} alt="Logo GEC" className="h-14 w-14 shrink-0 object-contain" />
          <p className="text-sm font-semibold text-[#1E3A8A] leading-snug">
            Guarda GEC Trivia en tu pantalla de inicio para abrirla como app y usarla 100% sin internet.
          </p>
        </div>

        <ol className="space-y-3 text-[#1E293B]">
          <li className="flex items-start gap-3 rounded-[18px] bg-[#FFF8EE] p-3 border border-[#E7D8C3]">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <Share className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold leading-snug pt-1">
              Toca el botón <strong>Compartir</strong> en la barra de Safari.
            </p>
          </li>
          <li className="flex items-start gap-3 rounded-[18px] bg-[#FFF8EE] p-3 border border-[#E7D8C3]">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#451A03]">
              <PlusSquare className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold leading-snug pt-1">
              Desliza y selecciona <strong>«Añadir a pantalla de inicio»</strong>.
            </p>
          </li>
        </ol>

        <ClayButton variant="primary" fullWidth onClick={onClose}>
          Entendido
        </ClayButton>
      </div>
    </ClayModal>
  );
}
