import { buscarConsultasPaciente } from "./buscarConsultasPaciente";
import { buscarProfissionais } from "./buscarProfissionais";
import { buscarEspecialidades } from "./buscarEspecialidades";
import { obterSessao } from "./obterSessao";
import type { ConsultaExibicao } from "../types/consulta";

export async function buscarConsultasPacienteExibicao(
  pacienteId?: number,
): Promise<ConsultaExibicao[]> {
  const usuarioId = pacienteId ?? obterSessao()?.usuario.id;
  if (!usuarioId) {
    throw new Error("Faça login para consultar seus agendamentos.");
  }

  const [consultas, profissionais, especialidades] = await Promise.all([
    buscarConsultasPaciente(usuarioId),
    buscarProfissionais(),
    buscarEspecialidades(),
  ]);
  const profissionaisPorId = new Map(
    profissionais.map((profissional) => [profissional.id, profissional.nome]),
  );
  const especialidadesPorId = new Map(
    especialidades.map((especialidade) => [especialidade.id, especialidade.nome]),
  );

  const agora = Date.now();

  return consultas
    .map((consulta) => {
      const medico = profissionaisPorId.get(consulta.profissional_id);
      const especialidade = especialidadesPorId.get(consulta.especialidade_id);

      if (!medico || !especialidade) {
        throw new Error(
          "Não foi possível encontrar o profissional ou a especialidade de uma consulta.",
        );
      }

      return {
        id: consulta.id,
        profissional_id: consulta.profissional_id,
        especialidade_id: consulta.especialidade_id,
        medico,
        especialidade,
        inicio_em: consulta.inicio_em,
        fim_em: consulta.fim_em,
        status: consulta.status.toUpperCase(),
      };
    })
    .sort(
      (consultaA, consultaB) => {
        const inicioA = new Date(consultaA.inicio_em).getTime();
        const inicioB = new Date(consultaB.inicio_em).getTime();
        const futuraA = inicioA >= agora;
        const futuraB = inicioB >= agora;

        if (futuraA !== futuraB) return futuraA ? -1 : 1;
        return futuraA ? inicioA - inicioB : inicioB - inicioA;
      },
    );
}
