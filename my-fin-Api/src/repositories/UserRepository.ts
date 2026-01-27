
// ============================================
// REPOSITORY - UserRepository.ts
// ============================================

import { pool } from '../database/connection';
import { PublicUser, UserFilter, PaginatedResult } from '../models/User';
import { User } from '../models/User';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import bcrypt from 'bcrypt';

export class UserRepository {
  
  // Buscar usuário para authenticação
  async findForAuthentication(name: string): Promise<User | null> {
    try {
 
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM usuarios WHERE nome = ?  AND ativo = true',
      [name]
    );
    
    return rows.length > 0 ? (rows[0] as User) : null;

    } catch (error) {
      console.error('Erro ao buscar usuário para autenticação:', error);
      throw error;
    }
  }
 
  async verifyPassword(email: string, password: string): Promise<User | null> {
    try {
      const [rows] = await pool.execute<RowDataPacket[]>(
        'SELECT * FROM usuarios WHERE email = ? AND ativo = true',
        [email]
      );
      
      if (rows.length === 0) {
        return null;
      }
      
      const user = rows[0] as User;
      
      // Compara a senha fornecida com o hash armazenado
      const isPasswordValid = await bcrypt.compare(password, user.senha);
      
      if (!isPasswordValid) {
        return null;
      }
      
      return user;
    } catch (error) {
      console.error('Erro ao verificar senha:', error);
      throw error;
    }
  }
  
  /**
   * Atualiza a senha de um usuário
   * Faz hash da nova senha antes de armazenar
   */
  async updatePassword(id: number, newPassword: string): Promise<boolean> {
    try {
      // Gera hash da nova senha
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      
      const [result] = await pool.execute(
        'UPDATE usuarios SET senha = ?, updated_at = NOW() WHERE id = ? AND ativo = true',
        [hashedPassword, id]
      );
      
      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      throw error;
    }
  }
 
  /**
   * Restaura um usuário que estava inativo
   */
  async restore(id: number): Promise<PublicUser | null> {
    try {
      // Primeiro, busca o usuário para verificar se existe
      const [checkRows] = await pool.execute<RowDataPacket[]>(
        'SELECT * FROM usuarios WHERE id = ? AND ativo = false',
        [id]
      );
      
      if (checkRows.length === 0) {
        return null; // Usuário não encontrado ou já está ativo
      }
      
      // Atualiza para ativo
      const [result] = await pool.execute(
        `UPDATE usuarios 
         SET ativo = true, updated_at = NOW() 
         WHERE id = ?`,
        [id]
      );
      
      if ((result as any).affectedRows === 0) {
        return null;
      }
      
      // Retorna o usuário atualizado (sem a senha)
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT id, nome, email, telefone, cargo, is_admin as isAdmin, 
                created_at as createdAt, updated_at as updatedAt,
                ultimo_acesso as ultimoAcesso
         FROM usuarios 
         WHERE id = ?`,
        [id]
      );
      
      return rows.length > 0 ? (rows[0] as PublicUser) : null;
    } catch (error) {
      console.error('Erro ao restaurar usuário:', error);
      throw error;
    }
  }

  // Criar novo usuário
  async create(user: User): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.senha, 10);
    
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO usuarios (nome, email, senha, telefone, data_nascimento, ativo) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user.nome,
        user.email,
        hashedPassword,
        user.telefone || null,
        user.data_nascimento || null,
        user.ativo !== undefined ? user.ativo : true
      ]
    );
    
    return {
      id: (result as any).insertId,
      ...user, 
    };
  }
  
  // Buscar todos os usuários com filtros
  async findAll(filters?: UserFilter): Promise<User[]> {
    let query = 'SELECT * FROM usuarios WHERE 1=1';
    const params: any[] = [];
    
    if (filters?.nome) {
      query += ' AND nome LIKE ?';
      params.push(`%${filters.nome}%`);
    }
    
    if (filters?.email) {
      query += ' AND email LIKE ?';
      params.push(`%${filters.email}%`);
    }
    
    if (filters?.ativo !== undefined) {
      query += ' AND ativo = ?';
      params.push(filters.ativo);
    }
    
    query += ' ORDER BY id DESC';
    
    if (filters?.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      
      if (filters?.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }
    
    const [rows] = await pool.execute<RowDataPacket[]>(query, params);
    return rows as User[];
  }
  
  // Buscar usuário por ID
  async findById(id: number): Promise<User | null> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM usuarios WHERE id = ?',
      [id]
    );
    
    return rows.length > 0 ? (rows[0] as User) : null;
  }
  
  async findActive(): Promise<PublicUser[]> {
    try {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT id, nome, email, telefone, cargo, is_admin as isAdmin, 
                created_at as createdAt, updated_at as updatedAt,
                ultimo_acesso as ultimoAcesso
         FROM usuarios 
         WHERE ativo = true
         ORDER BY nome ASC`
      );
      
      return rows as PublicUser[];
    } catch (error) {
      console.error('Erro ao buscar usuários ativos:', error);
      throw error;
    }
  }

  // Buscar usuário por email
  async findByEmail(email: string): Promise<User | null> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );
    
    return rows.length > 0 ? (rows[0] as User) : null;
  }
  
  // Atualizar usuário
  async update(id: number, user: Partial<User>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];
    
    if (user.nome !== undefined) {
      fields.push('nome = ?');
      values.push(user.nome);
    }
    
    if (user.email !== undefined) {
      fields.push('email = ?');
      values.push(user.email);
    }
    
    if (user.senha !== undefined) {
      const hashedPassword = await bcrypt.hash(user.senha, 10);
      fields.push('senha = ?');
      values.push(hashedPassword);
    }
    
    if (user.telefone !== undefined) {
      fields.push('telefone = ?');
      values.push(user.telefone);
    }
    
    if (user.data_nascimento !== undefined) {
      fields.push('data_nascimento = ?');
      values.push(user.data_nascimento);
    }
    
    if (user.foto_perfil !== undefined) {
      fields.push('foto_perfil = ?');
      values.push(user.foto_perfil);
    }
    
    if (user.ativo !== undefined) {
      fields.push('ativo = ?');
      values.push(user.ativo);
    }
    
    if (fields.length === 0) {
      return false;
    }
    
    values.push(id);
    
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }
  
  // Deletar usuário (soft delete)
  async softDelete(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE usuarios SET ativo = false WHERE id = ?',
      [id]
    );
    
    return result.affectedRows > 0;
  }
   
  // Contar total de usuários
  async count(filters?: UserFilter): Promise<number> {
    let query = 'SELECT COUNT(*) as total FROM usuarios WHERE 1=1';
    const params: any[] = [];
    
    if (filters?.nome) {
      query += ' AND nome LIKE ?';
      params.push(`%${filters.nome}%`);
    }
    
    if (filters?.email) {
      query += ' AND email LIKE ?';
      params.push(`%${filters.email}%`);
    }
    
    if (filters?.ativo !== undefined) {
      query += ' AND ativo = ?';
      params.push(filters.ativo);
    }
    
    const [rows] = await pool.execute<RowDataPacket[]>(query, params);
    return rows[0].total;
  }
  
  // Atualizar último acesso
  async updateLastAccess(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE usuarios SET ultimo_acesso = NOW() WHERE id = ?',
      [id]
    );
    
    return result.affectedRows > 0;
  }
  
  // Verificar se email já existe (útil para validação)
  async emailExists(email: string, excludeId?: number): Promise<boolean> {
    let query = 'SELECT COUNT(*) as count FROM usuarios WHERE email = ?';
    const params: any[] = [email];
    
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    
    const [rows] = await pool.execute<RowDataPacket[]>(query, params);
    return rows[0].count > 0;
  }


  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
    filters?: UserFilter
  ): Promise<PaginatedResult<PublicUser>> {
    try {
      const offset = (page - 1) * limit;
      
      let whereClause = 'WHERE 1=1';
      const params: any[] = [];
      
      if (filters?.ativo !== undefined) {
        whereClause += ' AND ativo = ?';
        params.push(filters.ativo);
      }
      
      if (filters?.nome) {
        whereClause += ' AND nome LIKE ?';
        params.push(`%${filters.nome}%`);
      }
      
      if (filters?.email) {
        whereClause += ' AND email LIKE ?';
        params.push(`%${filters.email}%`);
      }
      
      // Query para os dados
      const dataQuery = `
        SELECT id, nome, email, telefone, cargo, is_admin as isAdmin, 
               created_at as createdAt, updated_at as updatedAt,
               ultimo_acesso as ultimoAcesso, ativo
        FROM usuarios 
        ${whereClause}
        ORDER BY nome ASC
        LIMIT ? OFFSET ?
      `;
      
      // Query para o total
      const countQuery = `
        SELECT COUNT(*) as total 
        FROM usuarios 
        ${whereClause}
      `;
      
      const dataParams = [...params, limit, offset];
      
      const [dataRows] = await pool.execute<RowDataPacket[]>(dataQuery, dataParams);
      const [countRows] = await pool.execute<RowDataPacket[]>(countQuery, params);
      
      const total = countRows[0].total;
      const totalPages = Math.ceil(total / limit);
      
      return {
        data: dataRows as PublicUser[],
        total,
        page,
        limit,
        totalPages
      };
    } catch (error) {
      console.error('Erro ao buscar usuários paginados:', error);
      throw error;
    }
  }
}
