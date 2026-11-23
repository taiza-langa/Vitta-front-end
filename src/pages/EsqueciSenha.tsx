import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import { solicitarRecuperacaoSenha } from "../services/recuperarSenha";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [solicitado, setSolicitado] = useState(false);

  async function solicitar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      await solicitarRecuperacaoSenha(email.trim());
      setSolicitado(true);
    } catch (erroApi: unknown) {
      setErro(
        erroApi instanceof Error
          ? erroApi.message
          : "Não foi possível solicitar a recuperação agora.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthCard
      titulo="Esqueceu sua senha?"
      descricao={
        solicitado
          ? "Se esse e-mail estiver cadastrado, enviaremos um link para redefinir sua senha."
          : "Informe o e-mail da sua conta para receber um link de redefinição."
      }
    >
      {solicitado ? (
        <div className="space-y-5">
          <p
            role="status"
            className="rounded-xl bg-[#E4F3EF] px-4 py-3 text-sm leading-6 text-[#28796D]"
          >
            Confira sua caixa de entrada e a pasta de spam. O link expira em 30
            minutos.
          </p>
          <Link
            to="/login"
            className="block w-full rounded-xl bg-[#28796D] px-5 py-3.5 text-center font-semibold text-white transition hover:bg-[#22695F]"
          >
            Voltar para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={solicitar} className="space-y-4">
          <div>
            <label
              htmlFor="email-recuperacao"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              E-mail
            </label>
            <input
              id="email-recuperacao"
              name="email"
              type="email"
              required
              maxLength={255}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#28796D] focus:ring-4 focus:ring-emerald-800/10"
            />
          </div>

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
            {enviando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
          <p className="text-center text-sm text-gray-600">
            <Link
              to="/login"
              className="font-semibold text-[#28796D] hover:underline"
            >
              Voltar para o login
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
