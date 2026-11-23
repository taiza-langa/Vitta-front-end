import { apiRequest } from "./apiRequest";

export async function reagendarConsulta(
  id: number,
  inicioEm: string,
  fimEm: string,
): Promise<void> {
  await apiRequest(`/consultas/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      inicio_em: inicioEm,
      fim_em: fimEm,
      status: "agendada",
    }),
  });
}
