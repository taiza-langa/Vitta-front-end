import { apiRequest } from "./apiRequest";

export type StatusConsultaAdmin = "agendada" | "cancelada" | "concluida";

export async function atualizarStatusConsulta(
  consultaId: number,
  status: StatusConsultaAdmin,
): Promise<void> {
  await apiRequest(`/consultas/${consultaId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}
