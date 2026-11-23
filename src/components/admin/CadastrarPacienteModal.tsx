import { useState, type FormEvent } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";
import {
  criarPacienteAdmin,
  type PacienteCriadoAdmin,
} from "../../services/criarPacienteAdmin";
import { CampoTelefone } from "../forms/CampoTelefone";

interface CadastrarPacienteModalProps {
  onClose: () => void;
  onCreated: (resultado: PacienteCriadoAdmin) => void;
}

function dataHoje(): string {
  const hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  return hoje.toISOString().slice(0, 10);
}

function formatarDataNascimento(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) {
    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function converterDataNascimentoParaIso(valor: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!partes) return null;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() !== mes - 1 ||
    data.getUTCDate() !== dia ||
    data.toISOString().slice(0, 10) > dataHoje()
  ) {
    return null;
  }

  return data.toISOString().slice(0, 10);
}

function obterNumeroWhatsApp(telefone: string | null | undefined): string | null {
  const digitos = telefone?.replace(/\D/g, "") ?? "";
  const numero = digitos.length === 10 || digitos.length === 11
    ? `55${digitos}`
    : digitos;

  return numero.length >= 12 && numero.length <= 15 ? numero : null;
}

export function CadastrarPacienteModal({
  onClose,
  onCreated,
}: CadastrarPacienteModalProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [resultado, setResultado] = useState<PacienteCriadoAdmin | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const numeroWhatsApp = obterNumeroWhatsApp(resultado?.paciente.telefone);
  const mensagemWhatsApp = resultado
    ? `Olá, ${resultado.paciente.nome}! Seu cadastro na Vitta Saúde foi criado.\n\nE-mail: ${resultado.paciente.email}\nSenha temporária: ${resultado.senha_temporaria}\n\nNo primeiro acesso, será necessário criar uma nova senha.`
    : "";

  async function cadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    const dataNascimentoIso =
      converterDataNascimentoParaIso(dataNascimento);
    if (!dataNascimentoIso) {
      setErro("Informe uma data de nascimento válida no formato DD/MM/AAAA.");
      return;
    }

    setSalvando(true);

    try {
      const criado = await criarPacienteAdmin({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        data_nascimento: dataNascimentoIso,
      });
      setResultado(criado);
      onCreated(criado);
    } catch (erroApi: unknown) {
      setErro(
        erroApi instanceof Error
          ? erroApi.message
          : "Não foi possível cadastrar o paciente.",
      );
    } finally {
      setSalvando(false);
    }
  }

  async function copiarSenha() {
    if (!resultado) return;
    try {
      await navigator.clipboard.writeText(resultado.senha_temporaria);
      setCopiado(true);
    } catch {
      setErro("Não foi possível copiar. Selecione e copie a senha exibida.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#12332E]/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (!resultado && event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cadastro-paciente-titulo"
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-white p-5 shadow-2xl sm:rounded-[2rem] sm:p-7"
      >
        {!resultado && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cadastro de paciente"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F5F3] text-[#718884] hover:bg-[#E1F2ED]"
          >
            <X size={18} />
          </button>
        )}

        <h2
          id="cadastro-paciente-titulo"
          className="pr-12 text-xl font-semibold text-[#193F39]"
        >
          {resultado ? "Paciente cadastrado" : "Cadastrar paciente"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#718884]">
          {resultado
            ? "Compartilhe a senha temporária com o paciente. Ela será exibida somente agora."
            : "Uma senha temporária única será gerada. No primeiro acesso, o paciente deverá criar uma nova senha."}
        </p>

        {resultado ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-[#F1F7F5] p-4 text-sm text-[#193F39]">
              <span className="block font-semibold">{resultado.paciente.nome}</span>
              <span className="mt-1 block">{resultado.paciente.email}</span>
            </p>
            <label
              htmlFor="senha-temporaria-criada"
              className="block text-sm font-medium text-[#344C48]"
            >
              Senha temporária
            </label>
            <div className="flex gap-2">
              <input
                id="senha-temporaria-criada"
                readOnly
                value={resultado.senha_temporaria}
                className="min-w-0 flex-1 rounded-xl border border-[#DFE9E5] bg-[#F7FAF9] px-4 py-3 font-mono text-sm text-[#193F39]"
              />
              <button
                type="button"
                onClick={() => void copiarSenha()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2D806F] px-4 text-sm font-semibold text-white hover:bg-[#246F60]"
              >
                {copiado ? <Check size={16} /> : <Copy size={16} />}
                {copiado ? "Copiada" : "Copiar"}
              </button>
            </div>
            {numeroWhatsApp ? (
              <a
                href={`https://web.whatsapp.com/send?phone=${numeroWhatsApp}&text=${encodeURIComponent(mensagemWhatsApp)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#128C7E] focus-visible:ring-offset-2"
              >
                <MessageCircle size={18} />
                Enviar pelo WhatsApp
              </a>
            ) : (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Não há um telefone válido para abrir o WhatsApp. Copie os dados
                e envie por outro meio.
              </p>
            )}
            {erro && (
              <p role="alert" className="text-sm text-red-700">
                {erro}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-[#DFE9E5] px-4 py-3 text-sm font-semibold text-[#344C48] hover:bg-[#F7FAF9]"
            >
              Concluir
            </button>
          </div>
        ) : (
          <form onSubmit={cadastrar} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="novo-paciente-nome"
                className="mb-2 block text-sm font-medium text-[#344C48]"
              >
                Nome completo
              </label>
              <input
                id="novo-paciente-nome"
                required
                maxLength={150}
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                autoComplete="name"
                className="w-full rounded-xl border border-[#DFE9E5] px-4 py-3 text-sm outline-none focus:border-[#4A9689] focus:ring-2 focus:ring-[#4A9689]/15"
              />
            </div>
            <div>
              <label
                htmlFor="novo-paciente-email"
                className="mb-2 block text-sm font-medium text-[#344C48]"
              >
                E-mail
              </label>
              <input
                id="novo-paciente-email"
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                className="w-full rounded-xl border border-[#DFE9E5] px-4 py-3 text-sm outline-none focus:border-[#4A9689] focus:ring-2 focus:ring-[#4A9689]/15"
              />
            </div>
            <CampoTelefone
              id="novo-paciente-telefone"
              label="Telefone (opcional)"
              value={telefone}
              onChange={setTelefone}
              labelClassName="mb-2 block text-sm font-medium text-[#344C48]"
              className="w-full rounded-xl border border-[#DFE9E5] px-4 py-3 text-sm outline-none focus:border-[#4A9689] focus:ring-2 focus:ring-[#4A9689]/15"
            />
            <div>
              <label
                htmlFor="novo-paciente-nascimento"
                className="mb-2 block text-sm font-medium text-[#344C48]"
              >
                Data de nascimento
              </label>
              <input
                id="novo-paciente-nascimento"
                type="text"
                required
                value={dataNascimento}
                onChange={(event) =>
                  setDataNascimento(formatarDataNascimento(event.target.value))
                }
                placeholder="DD/MM/AAAA"
                maxLength={10}
                inputMode="numeric"
                autoComplete="bday"
                className="w-full rounded-xl border border-[#DFE9E5] px-4 py-3 text-sm outline-none focus:border-[#4A9689] focus:ring-2 focus:ring-[#4A9689]/15"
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
              disabled={salvando}
              className="w-full rounded-xl bg-[#2D806F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#246F60] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {salvando ? "Cadastrando..." : "Cadastrar paciente"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
