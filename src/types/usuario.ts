
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  tipo: string;
  senha_troca_obrigatoria?: boolean;
  telefone?: string;
  data_nascimento?: string | null;
  criado_em?: string;
}

export interface Sessao {
  token: string;
  usuario: Usuario;
}
