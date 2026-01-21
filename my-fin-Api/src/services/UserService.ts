
import { User, PublicUser, UserFilter, PaginatedResult } from '../models/User';
import { UserRepository } from '../repositories/UserRepository';

interface ServiceResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export class UserService {
  private repository: UserRepository;
  
  constructor() {
    this.repository = new UserRepository();
  }
  
  // ==========================================
  // CREATE
  // ==========================================
  
  async createUser(user: User): Promise<ServiceResponse<PublicUser>> {
    try {
      // Validações
      const validation = this.validateUser(user);
      if (!validation.success) {
        return validation;
      }
      
      // Verificar se email já existe
      const emailExists = await this.repository.emailExists(user.email);
      if (emailExists) {
        return { 
          success: false, 
          message: 'Email já cadastrado no sistema' 
        };
      }
      
      // Criar usuário (retorna PublicUser - sem senha)
      const newUser = await this.repository.create(user);
      
      return { 
        success: true, 
        message: 'Usuário criado com sucesso',
        data: newUser
      };
      
    } catch (error: any) {
      console.error('Erro ao criar usuário:', error);
      return { 
        success: false, 
        message: error.message || 'Erro ao criar usuário' 
      };
    }
  }
  
  // ==========================================
  // READ
  // ==========================================
  
  async getAllUsers(filters?: UserFilter): Promise<PublicUser[]> {
    try {
      return await this.repository.findAll(filters);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      return [];
    }
  }
  
  async getUsersPaginated(
    page: number = 1,
    limit: number = 10,
    filters?: UserFilter
  ): Promise<PaginatedResult<PublicUser>> {
    try {
      return await this.repository.findAllPaginated(page, limit, filters);
    } catch (error) {
      console.error('Erro ao buscar usuários paginados:', error);
      return {
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0
      };
    }
  }
  
  async getUserById(id: number): Promise<PublicUser | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      return null;
    }
  }
  
  async getActiveUsers(): Promise<PublicUser[]> {
    try {
      return await this.repository.findActive();
    } catch (error) {
      console.error('Erro ao buscar usuários ativos:', error);
      return [];
    }
  }
  
  // ==========================================
  // UPDATE
  // ==========================================
  
  async updateUser(id: number, user: Partial<User>): Promise<ServiceResponse<PublicUser>> {
    try {
      // Validações parciais
      if (user.nome && user.nome.trim().length < 3) {
        return { 
          success: false, 
          message: 'Nome deve ter pelo menos 3 caracteres' 
        };
      }
      
      if (user.email) {
        if (!this.isValidEmail(user.email)) {
          return { 
            success: false, 
            message: 'Email inválido' 
          };
        }
        
        const emailExists = await this.repository.emailExists(user.email, id);
        if (emailExists) {
          return { 
            success: false, 
            message: 'Email já cadastrado' 
          };
        }
      }
      
      if (user.senha && user.senha.length < 6) {
        return { 
          success: false, 
          message: 'Senha deve ter pelo menos 6 caracteres' 
        };
      }
      
      if (user.telefone && !this.isValidPhone(user.telefone)) {
        return { 
          success: false, 
          message: 'Telefone inválido' 
        };
      }
      
      const data = await this.repository.update(id, user);
      
      if (!data) {
        return { 
          success: false, 
          message: 'Usuário não encontrado' 
        };
      }
      
      return { 
        success: true, 
        message: 'Usuário atualizado com sucesso',
        data: data
      };
      
    } catch (error: any) {
      console.error('Erro ao atualizar usuário:', error);
      return { 
        success: false, 
        message: error.message || 'Erro ao atualizar usuário' 
      };
    }
  }
  
  async changePassword(
    id: number, 
    newPassword: string
  ): Promise<ServiceResponse> {
    try {
      if (newPassword.length < 6) {
        return { 
          success: false, 
          message: 'Senha deve ter pelo menos 6 caracteres' 
        };
      }
      
      const userupdated = await this.repository.updatePassword(id, newPassword);
      
      if (!userupdated) {
        return { 
          success: false, 
          message: 'Usuário não encontrado' 
        };
      }
      
      return { 
        success: true, 
        message: 'Senha alterada com sucesso' 
      };
      
    } catch (error: any) {
      console.error('Erro ao alterar senha:', error);
      return { 
        success: false, 
        message: error.message || 'Erro ao alterar senha' 
      };
    }
  }
  
  // ==========================================
  // DELETE
  // ==========================================
  
  async deleteUser(
    id: number, 
    permanent: boolean = false
  ): Promise<ServiceResponse> {
    try {
      const deleted = permanent  
      
         await this.repository.softDelete(id);
      
      if (!deleted) {
        return { 
          success: false, 
          message: 'Usuário não encontrado' 
        };
      }
      
      return { 
        success: true, 
        message: permanent 
          ? 'Usuário deletado permanentemente' 
          : 'Usuário desativado com sucesso' 
      };
      
    } catch (error: any) {
      console.error('Erro ao deletar usuário:', error);
      return { 
        success: false, 
        message: error.message || 'Erro ao deletar usuário' 
      };
    }
  }
  
  async restoreUser(id: number): Promise<ServiceResponse<PublicUser>> {
    try {
      const restored = await this.repository.restore(id);
      
      if (!restored) {
        return { 
          success: false, 
          message: 'Usuário não encontrado' 
        };
      }
      
      return { 
        success: true, 
        message: 'Usuário restaurado com sucesso',
        data: restored
      };
      
    } catch (error: any) {
      console.error('Erro ao restaurar usuário:', error);
      return { 
        success: false, 
        message: error.message || 'Erro ao restaurar usuário' 
      };
    }
  }
  
  // ==========================================
  // STATISTICS
  // ==========================================
  
  async getUserStats(): Promise<{
    total: number;
    ativos: number;
    inativos: number;
  }> {
    try {
      const total = await this.repository.count();
      const ativos = await this.repository.count({ ativo: true });
      const inativos = await this.repository.count({ ativo: false });
      
      return { total, ativos, inativos };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return { total: 0, ativos: 0, inativos: 0 };
    }
  }
  
  // ==========================================
  // AUTHENTICATION (usado pelo AuthService)
  // ==========================================
  
  async login(email: string, password: string): Promise<ServiceResponse<PublicUser>> {
    try {
      const user = await this.repository.verifyPassword(email, password);
      
      if (!user) {
        return {
          success: false,
          message: 'Email ou senha incorretos'
        };
      }
      
      // Atualiza último acesso
      await this.repository.updateLastAccess(user.id!);
      
      // Remove senha antes de retornar
      const { senha, ...publicUser } = user;
      
      return {
        success: true,
        message: 'Login realizado com sucesso',
        data: publicUser as PublicUser
      };
      
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      return {
        success: false,
        message: 'Erro ao fazer login'
      };
    }
  }
  
  // ==========================================
  // VALIDATIONS (privadas)
  // ==========================================
  
  private validateUser(user: User): ServiceResponse {
    if (!user.nome || user.nome.trim().length < 3) {
      return { 
        success: false, 
        message: 'Nome deve ter pelo menos 3 caracteres' 
      };
    }
    
    if (!user.email || !this.isValidEmail(user.email)) {
      return { 
        success: false, 
        message: 'Email inválido' 
      };
    }
    
    if (!user.senha || user.senha.length < 6) {
      return { 
        success: false, 
        message: 'Senha deve ter pelo menos 6 caracteres' 
      };
    }
    
    if (user.telefone && !this.isValidPhone(user.telefone)) {
      return { 
        success: false, 
        message: 'Telefone inválido' 
      };
    }
    
    return { success: true, message: 'Validação OK' };
  }
  
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  private isValidPhone(phone: string): boolean {
    // Aceita formatos: (11) 98765-4321 ou (11) 8765-4321
    const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/;
    return phoneRegex.test(phone);
  }
}