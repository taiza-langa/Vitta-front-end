import { useState } from "react";
import { criarConsulta } from "../services/criarConsulta";
import { reagendarConsulta as reagendarConsultaApi } from "../services/reagendarConsulta";
import { calcularFimConsulta } from "../services/calcularFimConsulta";
import { obterSessao } from "../services/obterSessao";
import type { ConsultaExibicao } from "../types/consulta";

interface UseSalvarConsultaProps {
  especialidadeId: string;
  profissionalId: string;
  data: string;
  horario: string;
  consultaEmEdicao?: ConsultaExibicao;
  pacienteId?: number;
  onSuccess: () => void;
}

export function useSalvarConsulta({
  especialidadeId,
  profissionalId,
  data,
  horario,
  consultaEmEdicao,
  pacienteId,
  onSuccess,
}: UseSalvarConsultaProps) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvarConsulta() {
    const usuarioId = pacienteId ?? obterSessao()?.usuario.id;
    if (
      usuarioId === undefined ||
      !Number.isInteger(usuarioId) ||
      usuarioId < 1 ||
      !especialidadeId ||
      !profissionalId ||
      !data ||
      !horario
    ) {
      setErro("Selecione uma especialidade, profissional, dia e horário válidos.");
      return;
    }

    setSalvando(true);
    setErro(null);

    try {
      const inicioEm = `${data}T${horario}:00`;
      const fimEm = calcularFimConsulta(data, horario);
      if (consultaEmEdicao) {
        await reagendarConsultaApi(consultaEmEdicao.id, inicioEm, fimEm);
      } else {
        await criarConsulta({
          paciente_id: usuarioId,
          profissional_id: Number(profissionalId),
          especialidade_id: Number(especialidadeId),
          inicio_em: inicioEm,
          fim_em: fimEm,
        });
      }
      onSuccess();
    } catch (erroApi: unknown) {
      setErro(
        erroApi instanceof Error
          ? erroApi.message
          : consultaEmEdicao
            ? "Não foi possível reagendar a consulta."
            : "Não foi possível salvar o agendamento.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return { salvarConsulta, salvando, erro };
}
