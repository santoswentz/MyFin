
// ============================================
// TIPOS - types/User.ts
// ============================================
 
export interface User {
  id?: number;
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  data_nascimento?: Date | string;
  foto_perfil?: string;
  data_cadastro?: Date;
  ultimo_acesso?: Date;
  ativo?: boolean;
}

export type PublicUser = Omit<User, 'senha'>;

export interface UserFilter {
  nome?: string;
  email?: string;
  ativo?: boolean;
  limit?: number;
  offset?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 
