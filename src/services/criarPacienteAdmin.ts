import { apiRequest } from "./apiRequest";
import type { Paciente } from "../types/paciente";

export interface NovoPacienteAdmin {
  nome: string;
  email: string;
  telefone: string;
  data_nascimento: string;
}

export interface PacienteCriadoAdmin {
  paciente: Paciente;
  senha_temporaria: string;
}

export async function criarPacienteAdmin(
  dados: NovoPacienteAdmin,
): Promise<PacienteCriadoAdmin> {
  const response = await apiRequest("/pacientes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  return response.json() as Promise<PacienteCriadoAdmin>;
}
