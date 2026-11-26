import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, MoreHorizontal } from "lucide-react";
import { formatarDiaAgendamento } from "../../services/formatarDiaAgendamento";
import { formatarHorarioAgenda } from "../../services/formatarHorarioAgenda";
import type { ConsultaExibicao } from "../../types/consulta";
import type { StatusConsultaAdmin } from "../../services/atualizarStatusConsulta";

interface AgendamentoPacienteItemProps {
  consulta: ConsultaExibicao;
  atualizando: boolean;
  onAtualizarStatus: (
    consulta: ConsultaExibicao,
    status: StatusConsultaAdmin,
  ) => void;
  onReagendar: (consulta: ConsultaExibicao) => void;
}

export function AgendamentoPacienteItem({
  consulta,
  atualizando,
  onAtualizarStatus,
  onReagendar,
}: AgendamentoPacienteItemProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuAberto) return;

    function fecharAoClicarFora(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuAberto(false);
      }
    }

    function fecharComEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuAberto(false);
    }

    document.addEventListener("mousedown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [menuAberto]);

  const statusNormalizado = consulta.status.toLowerCase();
  const cancelada = statusNormalizado === "cancelada";
  const concluida =
    statusNormalizado === "concluida" || statusNormalizado === "concluída";
  const statusExibido = cancelada
    ? "Cancelada"
    : concluida
      ? "Concluída"
      : "Agendada";
  const data = formatarDiaAgendamento(consulta.inicio_em.slice(0, 10));

  return (
    <li className="flex items-start gap-3 border-t border-[#E8EFEC] px-4 py-4 sm:items-center sm:px-5">
      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#58A294] sm:mt-0" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#193F39]">
          {consulta.especialidade}
        </p>
        <p className="mt-1 text-xs text-[#718884]">
          {consulta.medico} · {data} · {formatarHorarioAgenda(consulta.inicio_em)}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-[#8A9B97]">
          <Clock3 size={12} />
          {formatarHorarioAgenda(consulta.inicio_em)} –{" "}
          {formatarHorarioAgenda(consulta.fim_em)}
        </p>
      </div>

      <span
        className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${
          cancelada
            ? "bg-[#FCE9E6] text-[#B95449]"
            : concluida
              ? "bg-[#E8EFEC] text-[#718884]"
              : "bg-[#E4F3EF] text-[#28796D]"
        }`}
      >
        {statusExibido}
      </span>

      {!cancelada && !concluida && (
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label={`Ações da consulta de ${consulta.especialidade}`}
            aria-expanded={menuAberto}
            disabled={atualizando}
            onClick={() => setMenuAberto((aberto) => !aberto)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F5F3] text-[#718884] transition hover:bg-[#E1F2ED] disabled:opacity-50"
          >
            <MoreHorizontal size={19} />
          </button>

          {menuAberto && (
            <div className="absolute right-0 top-11 z-20 w-52 rounded-2xl border border-[#DFE9E5] bg-white p-2 shadow-xl">
              <button
                type="button"
                disabled={atualizando}
                onClick={() => {
                  setMenuAberto(false);
                  onAtualizarStatus(consulta, "concluida");
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#28796D] hover:bg-[#F0F8F5] disabled:opacity-50"
              >
                <CheckCircle2 size={14} />
                Marcar como concluída
              </button>
              <button
                type="button"
                disabled={atualizando}
                onClick={() => {
                  setMenuAberto(false);
                  onReagendar(consulta);
                }}
                className="w-full rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#28796D] hover:bg-[#F0F8F5] disabled:opacity-50"
              >
                Reagendar consulta
              </button>
              <button
                type="button"
                disabled={atualizando}
                onClick={() => {
                  setMenuAberto(false);
                  onAtualizarStatus(consulta, "cancelada");
                }}
                className="w-full rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#B95449] hover:bg-red-50 disabled:opacity-50"
              >
                Cancelar consulta
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
