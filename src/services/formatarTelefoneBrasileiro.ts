export function formatarTelefoneBrasileiro(valor: string): string {
  let digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length > 11) {
    digitos = digitos.slice(2);
  }
  digitos = digitos.slice(0, 11);

  if (digitos.length <= 2) {
    if (!digitos) return "";
    return digitos.length === 2 ? `(${digitos}) ` : `(${digitos}`;
  }

  const ddd = digitos.slice(0, 2);
  const numero = digitos.slice(2);
  if (numero.length <= 4) return `(${ddd}) ${numero}`;
  if (digitos.length <= 10) {
    return `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;
  }
  return `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
}
