import { apiRequest } from "./apiRequest";
import type { Sessao } from "../types/usuario";

export async function trocarSenhaTemporaria(
  senhaAtual: string,
  novaSenha: string,
): Promise<Sessao> {
  const response = await apiRequest("/auth/trocar-senha", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      senha_atual: senhaAtual,
      nova_senha: novaSenha,
    }),
  });

  return response.json() as Promise<Sessao>;
}
