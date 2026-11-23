import { getJson } from "./getJson";
import type { Paciente } from "../types/paciente";

export function buscarPacientes(): Promise<Paciente[]> {
  return getJson<Paciente[]>("/pacientes");
}
