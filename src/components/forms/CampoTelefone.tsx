import { useLayoutEffect, useRef, type ChangeEvent } from "react";
import { formatarTelefoneBrasileiro } from "../../services/formatarTelefoneBrasileiro";

interface CampoTelefoneProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  labelClassName?: string;
  disabled?: boolean;
}

export function CampoTelefone({
  id,
  label,
  value,
  onChange,
  className,
  labelClassName = "mb-2 block text-sm font-medium text-gray-700",
  disabled = false,
}: CampoTelefoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const posicaoCursorRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (posicaoCursorRef.current == null) return;
    inputRef.current?.setSelectionRange(
      posicaoCursorRef.current,
      posicaoCursorRef.current,
    );
    posicaoCursorRef.current = null;
  }, [value]);

  function atualizarTelefone(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const posicaoAtual = input.selectionStart ?? input.value.length;
    const digitosAntesDoCursor = input.value
      .slice(0, posicaoAtual)
      .replace(/\D/g, "").length;
    const valorFormatado = formatarTelefoneBrasileiro(input.value);
    const digitosFormatados = valorFormatado.replace(/\D/g, "").length;
    const digitosAlvo = Math.min(digitosAntesDoCursor, digitosFormatados);
    const posicaoFormatada =
      digitosAlvo === 0
        ? valorFormatado
          ? 1
          : 0
        : [...valorFormatado].findIndex(
            (_, index) =>
              valorFormatado
                .slice(0, index + 1)
                .replace(/\D/g, "").length >= digitosAlvo,
          ) + 1;

    posicaoCursorRef.current = Math.max(0, posicaoFormatada);
    onChange(valorFormatado);
  }

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={formatarTelefoneBrasileiro(value)}
        onChange={atualizarTelefone}
        placeholder="(00) 00000-0000"
        maxLength={15}
        disabled={disabled}
        className={className}
      />
    </div>
  );
}
