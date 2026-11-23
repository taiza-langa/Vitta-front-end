import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import CampoAutenticacao from "../components/forms/CampoAutenticacao";
import { obterSessao } from "../services/obterSessao";
import { salvarSessao } from "../services/salvarSessao";
import { trocarSenhaTemporaria } from "../services/trocarSenhaTemporaria";

export default function TrocarSenha() {
  const sessao = obterSessao();
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  if (!sessao) return <Navigate to="/login" replace />;
  if (!sessao.usuario.senha_troca_obrigatoria) {
    return <Navigate to="/" replace />;
  }

  async function salvarNovaSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    if (novaSenha !== confirmacao) {
      setErro("A confirmação não corresponde à nova senha.");
      return;
    }

    setEnviando(true);
    try {
      const novaSessao = await trocarSenhaTemporaria(senhaAtual, novaSenha);
      salvarSessao(novaSessao);
      navigate("/", { replace: true });
    } catch (erroApi: unknown) {
      setErro(
        erroApi instanceof Error
          ? erroApi.message
          : "Não foi possível atualizar sua senha.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthCard
      titulo="Defina sua senha"
      descricao="Por segurança, troque a senha temporária antes de continuar."
    >
      <form onSubmit={salvarNovaSenha} className="space-y-4">
        <CampoAutenticacao
          id="senha-temporaria"
          label="Senha temporária"
          type="password"
          value={senhaAtual}
          onChange={setSenhaAtual}
          autoComplete="current-password"
        />
        <CampoAutenticacao
          id="nova-senha"
          label="Nova senha (mínimo de 8 caracteres)"
          type="password"
          value={novaSenha}
          onChange={setNovaSenha}
          autoComplete="new-password"
          minLength={8}
        />
        <CampoAutenticacao
          id="confirmar-senha"
          label="Confirme a nova senha"
          type="password"
          value={confirmacao}
          onChange={setConfirmacao}
          autoComplete="new-password"
          minLength={8}
        />

        {erro && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-xl bg-[#28796D] px-5 py-3.5 font-semibold text-white transition hover:bg-[#22695F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Salvando..." : "Salvar nova senha"}
        </button>
      </form>
    </AuthCard>
  );
}
