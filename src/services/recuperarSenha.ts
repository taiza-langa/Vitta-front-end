import { apiRequest } from "./apiRequest";

async function postarAuth<T>(endpoint: string, dados: unknown): Promise<T> {
  const response = await apiRequest(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  return response.json() as Promise<T>;
}

export function solicitarRecuperacaoSenha(
  email: string,
): Promise<{ mensagem: string }> {
  return postarAuth("/auth/esqueci-senha", { email });
}

export function redefinirSenha(
  token: string,
  novaSenha: string,
): Promise<{ mensagem: string }> {
  return postarAuth("/auth/redefinir-senha", {
    token,
    nova_senha: novaSenha,
  });
}
