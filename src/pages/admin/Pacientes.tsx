import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  Search,
  UserPlus,
  UserRound,
} from "lucide-react";
import { CadastrarPacienteModal } from "../../components/admin/CadastrarPacienteModal";
import { AgendamentoPacienteItem } from "../../components/admin/AgendamentoPacienteItem";
import { AgendamentoModal } from "../../components/modals/AgendamentoModal";
import { Toast } from "../../components/ui/Toast";
import { usePacientesAdmin } from "../../hooks/usePacientesAdmin";
import type { ConsultaExibicao } from "../../types/consulta";
import type { StatusConsultaAdmin } from "../../services/atualizarStatusConsulta";

export default function Pacientes() {
  const {
    pacientes,
    pacienteSelecionado,
    pacienteSelecionadoId,
    setPacienteSelecionadoId,
    consultas,
    carregandoPacientes,
    carregandoConsultas,
    atualizandoConsultaId,
    erro,
    alterarStatus,
    recarregarConsultas,
    adicionarPaciente,
  } = usePacientesAdmin();
  const [busca, setBusca] = useState("");
  const [cadastroAberto, setCadastroAberto] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [consultaEmEdicao, setConsultaEmEdicao] =
    useState<ConsultaExibicao | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const pacientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return pacientes;

    return pacientes.filter((paciente) =>
      [paciente.nome, paciente.email, paciente.telefone ?? ""]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(termo),
    );
  }, [busca, pacientes]);
  const mostrarToast = (message: string) => {
    setToast((atual) => ({ id: (atual?.id ?? 0) + 1, message }));
  };

  const atualizarStatus = async (
    consulta: ConsultaExibicao,
    status: StatusConsultaAdmin,
  ) => {
    if (
      status === "cancelada" &&
      !window.confirm("Deseja cancelar esta consulta?")
    ) {
      return;
    }

    if (await alterarStatus(consulta.id, status)) {
      mostrarToast(
        status === "concluida"
          ? "Consulta marcada como concluída."
          : status === "cancelada"
            ? "Consulta cancelada."
            : "Status da consulta atualizado.",
      );
    }
  };

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-start gap-5 lg:grid-cols-[minmax(19rem,0.85fr)_minmax(0,1.9fr)] lg:gap-6">
        <section className="overflow-hidden rounded-3xl border border-[#DFE9E5] bg-white shadow-[0_8px_24px_rgba(25,63,57,0.06)]">
          <header className="flex flex-col gap-3 border-b border-[#E8EFEC] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h1 className="font-medium text-[#193F39]">Pacientes</h1>
              <p className="mt-1 text-xs text-[#7D9290]">
                {pacientes.length}{" "}
                {pacientes.length === 1
                  ? "paciente encontrado"
                  : "pacientes encontrados"}
              </p>
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              <label className="relative block min-w-0 flex-1 sm:w-40 sm:flex-none">
                <span className="sr-only">Buscar paciente</span>
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#91A39F]"
                />
                <input
                  type="search"
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                  placeholder="Buscar paciente..."
                  className="w-full rounded-xl border border-[#DFE9E5] py-2.5 pl-9 pr-3 text-xs text-[#193F39] outline-none transition placeholder:text-[#9AABA7] focus:border-[#4A9689] focus:ring-2 focus:ring-[#4A9689]/15"
                />
              </label>
              <span className="group relative shrink-0">
                <button
                  type="button"
                  aria-label="Cadastrar paciente"
                  aria-describedby="tooltip-cadastrar-paciente"
                  onClick={() => setCadastroAberto(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2D806F] text-white transition hover:bg-[#246F60] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A9689] focus-visible:ring-offset-2"
                >
                  <UserPlus size={18} />
                </button>
                <span
                  id="tooltip-cadastrar-paciente"
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-full z-30 mt-2 whitespace-nowrap rounded-lg bg-[#193F39] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  Cadastrar paciente
                </span>
              </span>
            </div>
          </header>

          {carregandoPacientes ? (
            <p role="status" className="px-5 py-12 text-center text-sm text-[#7D9290]">
              Carregando pacientes...
            </p>
          ) : pacientesFiltrados.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <UserRound className="mx-auto text-gray-400" size={30} />
              <p className="mt-3 text-sm text-[#7D9290]">
                {pacientes.length === 0
                  ? "Nenhum paciente cadastrado."
                  : "Nenhum paciente corresponde à busca."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8EFEC]">
              {pacientesFiltrados.map((paciente) => {
                const selecionado = paciente.id === pacienteSelecionadoId;
                const iniciais = paciente.nome
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((parte) => parte[0] ?? "")
                  .join("")
                  .toUpperCase();

                return (
                  <li key={paciente.id}>
                    <button
                      type="button"
                      aria-current={selecionado ? "true" : undefined}
                      onClick={() => setPacienteSelecionadoId(paciente.id)}
                      className={`flex w-full items-center gap-3 border-l-[3px] px-4 py-4 text-left transition sm:px-5 ${
                        selecionado
                          ? "border-[#2D806F] bg-[#EDF7F4]"
                          : "border-transparent hover:bg-[#F7FAF9]"
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E1F0EC] text-[10px] font-bold text-[#28796D]">
                        {iniciais}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-[#193F39]">
                          {paciente.nome}
                        </span>
                        <span className="mt-1 block truncate text-[10px] text-[#7D9290]">
                          {paciente.telefone || paciente.email}
                        </span>
                      </span>
                      <ChevronRight
                        size={17}
                        className="shrink-0 text-[#4C716A]"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="relative z-10 min-w-0 overflow-visible rounded-3xl border border-[#DFE9E5] bg-white shadow-[0_8px_24px_rgba(25,63,57,0.06)]">
          {pacienteSelecionado ? (
            <>
              <header className="flex flex-col gap-4 border-b border-[#E8EFEC] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E1F0EC] text-xs font-bold text-[#28796D]">
                    {pacienteSelecionado.nome
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((parte) => parte[0] ?? "")
                      .join("")
                      .toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-medium text-[#193F39]">
                      {pacienteSelecionado.nome}
                    </span>
                    <span className="mt-1 block truncate text-xs text-[#7D9290]">
                      {pacienteSelecionado.telefone ||
                        pacienteSelecionado.email}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConsultaEmEdicao(null);
                    setModalAberto(true);
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2D806F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#246F60]"
                >
                  <span aria-hidden="true">+</span>
                  Agendar consulta
                </button>
              </header>

                {erro && (
                  <p
                    role="alert"
                    className="mx-4 mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-5"
                  >
                    {erro}
                  </p>
                )}

                <h2 className="px-5 py-3 text-xs font-medium text-[#344C48] sm:px-6">
                  Agendamentos e histórico
                </h2>

                {carregandoConsultas ? (
              <p
                role="status"
                className="border-t border-[#E8EFEC] px-5 py-10 text-center text-sm text-[#7D9290]"
              >
                Carregando consultas...
              </p>
                ) : consultas.length === 0 ? (
              <div className="border-t border-[#E8EFEC] px-5 py-10 text-center">
                <CalendarDays className="mx-auto text-[#91A39F]" size={28} />
                <p className="mt-3 text-sm text-[#7D9290]">
                  Este paciente ainda não possui consultas.
                </p>
              </div>
                ) : (
                  <ul>
                    {consultas.map((consulta) => (
                      <AgendamentoPacienteItem
                        key={consulta.id}
                        consulta={consulta}
                        atualizando={atualizandoConsultaId === consulta.id}
                        onAtualizarStatus={atualizarStatus}
                        onReagendar={(consultaSelecionada) => {
                          setConsultaEmEdicao(consultaSelecionada);
                          setModalAberto(true);
                        }}
                      />
                    ))}
                  </ul>
                )}
            </>
          ) : (
            <div className="px-5 py-16 text-center">
              <UserRound className="mx-auto text-gray-400" size={30} />
              <p className="mt-3 text-sm text-[#7D9290]">
                Selecione um paciente para visualizar as consultas.
              </p>
            </div>
          )}
        </section>
      </div>

      {modalAberto && pacienteSelecionado && (
        <AgendamentoModal
          pacienteId={pacienteSelecionado.id}
          pacienteNome={pacienteSelecionado.nome}
          consultaEmEdicao={consultaEmEdicao ?? undefined}
          onClose={() => {
            setModalAberto(false);
            setConsultaEmEdicao(null);
          }}
          onConfirm={() => {
            setModalAberto(false);
            setConsultaEmEdicao(null);
            recarregarConsultas();
            mostrarToast(
              consultaEmEdicao
                ? "Consulta reagendada com sucesso."
                : "Consulta agendada com sucesso.",
            );
          }}
        />
      )}

      {cadastroAberto && (
        <CadastrarPacienteModal
          onClose={() => setCadastroAberto(false)}
          onCreated={({ paciente }) => adicionarPaciente(paciente)}
        />
      )}

      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </section>
  );
}
