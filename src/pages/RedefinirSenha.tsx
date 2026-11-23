import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import CampoAutenticacao from "../components/forms/CampoAutenticacao";
import { redefinirSenha } from "../services/recuperarSenha";

export default function RedefinirSenha() {
  const [parametros] = useSearchParams();
  const token = parametros.get("token") ?? "";
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [concluido, setConcluido] = useState(false);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    if (novaSenha !== confirmacao) {
      setErro("A confirmação não corresponde à nova senha.");
      return;
    }

    setEnviando(true);
    try {
      await redefinirSenha(token, novaSenha);
      setConcluido(true);
    } catch (erroApi: unknown) {
      setErro(
        erroApi instanceof Error
          ? erroApi.message
          : "Não foi possível redefinir a senha.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthCard
      titulo={concluido ? "Senha atualizada" : "Redefina sua senha"}
      descricao={
        concluido
          ? "Sua senha foi alterada. Entre com sua nova senha."
          : "Crie uma nova senha com pelo menos 8 caracteres."
      }
    >
      {concluido ? (
        <Link
          to="/login"
          className="block w-full rounded-xl bg-[#28796D] px-5 py-3.5 text-center font-semibold text-white transition hover:bg-[#22695F]"
        >
          Ir para o login
        </Link>
      ) : !token ? (
        <div className="space-y-5">
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            Este link de redefinição está incompleto ou inválido.
          </p>
          <Link
            to="/esqueci-senha"
            className="block text-center text-sm font-semibold text-[#28796D] hover:underline"
          >
            Solicitar outro link
          </Link>
        </div>
      ) : (
        <form onSubmit={salvar} className="space-y-4">
          <CampoAutenticacao
            id="nova-senha"
            label="Nova senha"
            type="password"
            value={novaSenha}
            onChange={setNovaSenha}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
          />
          <CampoAutenticacao
            id="confirmar-nova-senha"
            label="Confirme a nova senha"
            type="password"
            value={confirmacao}
            onChange={setConfirmacao}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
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
      )}
    </AuthCard>
  );
}
