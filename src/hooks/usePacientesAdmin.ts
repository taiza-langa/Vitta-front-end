import { useCallback, useEffect, useMemo, useState } from "react";
import { atualizarStatusConsulta } from "../services/atualizarStatusConsulta";
import { buscarConsultasPacienteExibicao } from "../services/buscarConsultasPacienteExibicao";
import { buscarPacientes } from "../services/buscarPacientes";
import type { ConsultaExibicao } from "../types/consulta";
import type { Paciente } from "../types/paciente";
import type { StatusConsultaAdmin } from "../services/atualizarStatusConsulta";

interface EstadoConsultasPaciente {
  pacienteId: number;
  consultas: ConsultaExibicao[];
  erro: string | null;
}

export function usePacientesAdmin() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pacienteSelecionadoId, setPacienteSelecionadoId] = useState<
    number | null
  >(null);
  const [estadoConsultas, setEstadoConsultas] =
    useState<EstadoConsultasPaciente | null>(null);
  const [carregandoPacientes, setCarregandoPacientes] = useState(true);
  const [erroPacientes, setErroPacientes] = useState<string | null>(null);
  const [atualizandoConsultaId, setAtualizandoConsultaId] = useState<
    number | null
  >(null);
  const [versaoConsultas, setVersaoConsultas] = useState(0);

  useEffect(() => {
    let ativo = true;

    buscarPacientes()
      .then((dados) => {
        if (!ativo) return;
        setPacientes(dados);
        setPacienteSelecionadoId((selecionado) =>
          dados.some((paciente) => paciente.id === selecionado)
            ? selecionado
            : (dados[0]?.id ?? null),
        );
      })
      .catch((erroApi: unknown) => {
        if (ativo) {
          setErroPacientes(
            erroApi instanceof Error
              ? erroApi.message
              : "Não foi possível carregar os pacientes.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregandoPacientes(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (pacienteSelecionadoId == null) return;

    let ativo = true;
    const pacienteId = pacienteSelecionadoId;

    buscarConsultasPacienteExibicao(pacienteId)
      .then((consultas) => {
        if (ativo) {
          setEstadoConsultas({ pacienteId, consultas, erro: null });
        }
      })
      .catch((erroApi: unknown) => {
        if (ativo) {
          setEstadoConsultas({
            pacienteId,
            consultas: [],
            erro:
              erroApi instanceof Error
                ? erroApi.message
                : "Não foi possível carregar os agendamentos deste paciente.",
          });
        }
      });

    return () => {
      ativo = false;
    };
  }, [pacienteSelecionadoId, versaoConsultas]);

  const pacienteSelecionado = useMemo(
    () =>
      pacientes.find((paciente) => paciente.id === pacienteSelecionadoId) ??
      null,
    [pacienteSelecionadoId, pacientes],
  );
  const estadoConsultasAtual =
    estadoConsultas?.pacienteId === pacienteSelecionadoId
      ? estadoConsultas
      : null;

  const recarregarConsultas = useCallback(() => {
    setVersaoConsultas((versao) => versao + 1);
  }, []);

  const adicionarPaciente = useCallback((paciente: Paciente) => {
    setPacientes((atuais) =>
      [...atuais.filter((atual) => atual.id !== paciente.id), paciente].sort(
        (pacienteA, pacienteB) =>
          pacienteA.nome.localeCompare(pacienteB.nome, "pt-BR"),
      ),
    );
    setPacienteSelecionadoId(paciente.id);
  }, []);

  const alterarStatus = useCallback(
    async (
      consultaId: number,
      status: StatusConsultaAdmin,
    ): Promise<boolean> => {
      setAtualizandoConsultaId(consultaId);
      setErroPacientes(null);

      try {
        await atualizarStatusConsulta(consultaId, status);
        setVersaoConsultas((versao) => versao + 1);
        return true;
      } catch (erroApi: unknown) {
        setErroPacientes(
          erroApi instanceof Error
            ? erroApi.message
            : "Não foi possível atualizar o status da consulta.",
        );
        return false;
      } finally {
        setAtualizandoConsultaId(null);
      }
    },
    [],
  );

  return {
    pacientes,
    pacienteSelecionado,
    pacienteSelecionadoId,
    setPacienteSelecionadoId,
    consultas: estadoConsultasAtual?.consultas ?? [],
    carregandoPacientes,
    carregandoConsultas:
      pacienteSelecionadoId != null && estadoConsultasAtual == null,
    atualizandoConsultaId,
    erro:
      erroPacientes ??
      estadoConsultasAtual?.erro ??
      null,
    alterarStatus,
    recarregarConsultas,
    adicionarPaciente,
  };
}
