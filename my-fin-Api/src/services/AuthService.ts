
import { UserRepository } from '../repositories/UserRepository';
import { JwtUtils } from '../utils/jwt.utils';
import { LoginRequest, RegisterRequest, AuthResponse } from '../models/Auth';
import bcrypt from 'bcrypt';
import { User } from '../models/User';

export class AuthService {
  private userRepository: UserRepository;
  
  constructor() {
    this.userRepository = new UserRepository();
  }
  
  // Registro de novo usuário
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      // Validações
      if (!data.nome || data.nome.trim().length < 3) {
        return {
          success: false,
          message: 'Nome deve ter pelo menos 3 caracteres'
        };
      }
      
      if (!data.email || !this.isValidEmail(data.email)) {
        return {
          success: false,
          message: 'Email inválido'
        };
      }
      
      if (!data.senha || data.senha.length < 6) {
        return {
          success: false,
          message: 'Senha deve ter pelo menos 6 caracteres'
        };
      }
      
      // Verificar se email já existe
      const emailExists = await this.userRepository.emailExists(data.email);
      if (emailExists) {
        return {
          success: false,
          message: 'Email já cadastrado'
        };
      }
      
      // Criar usuário
      const user: User  = await this.userRepository.create({
        nome: data.nome,
        email: data.email,
        senha: data.senha,
        telefone: data.telefone,
        ativo: true
      });
      
      // Gerar tokens
      const tokens = JwtUtils.generateTokens({
        userId: user.id!,
        email: user.email,
        nome: user.nome
      });
      
      return {
        success: true,
        message: 'Usuário registrado com sucesso',
        data: {
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      };
      
    } catch (error: any) {
      console.error('Erro ao registrar:', error);
      return {
        success: false,
        message: 'Erro ao registrar usuário'
      };
    }
  }
  
  // Login
  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      // Validações
      if (!data.email || !data.password) {
        return {
          success: false,
          message: 'Email e senha são obrigatórios'
        };
      }
      
      // Buscar usuário (com senha)
      const user = await this.userRepository.findForAuthentication(data.email);
      
      if (!user) {
        return {
          success: false,
          message: 'Email ou senha incorretos'
        };
      }
      
      // Verificar senha
      const isValidPassword = await bcrypt.compare(data.password, user.senha);
      
      if (!isValidPassword) {
        return {
          success: false,
          message: 'Email ou senha incorretos'
        };
      }
      
      // Verificar se está ativo
      if (!user.ativo) {
        return {
          success: false,
          message: 'Usuário inativo. Entre em contato com o suporte.'
        };
      }
      
      // Atualizar último acesso
      await this.userRepository.updateLastAccess(user.id!);
      
      // Remover senha
      const { senha, ...userWithoutPassword } = user;
      
      // Gerar tokens
      const tokens = JwtUtils.generateTokens({
        userId: user.id!,
        email: user.email,
        nome: user.nome
      });
      
      return {
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user: userWithoutPassword,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      };
      
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      return {
        success: false,
        message: 'Erro ao fazer login'
      };
    }
  }
  
  // Renovar token (refresh)
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      // Verificar refresh token
      const decoded = JwtUtils.verifyRefreshToken(refreshToken);
      
      if (!decoded) {
        return {
          success: false,
          message: 'Refresh token inválido ou expirado'
        };
      }
      
      // Buscar usuário atualizado
      const user = await this.userRepository.findById(decoded.userId);
      
      if (!user) {
        return {
          success: false,
          message: 'Usuário não encontrado'
        };
      }
      
      if (!user.ativo) {
        return {
          success: false,
          message: 'Usuário inativo'
        };
      }
      
      // Gerar novos tokens
      const tokens = JwtUtils.generateTokens({
        userId: user.id!,
        email: user.email,
        nome: user.nome
      });
      
      return {
        success: true,
        message: 'Token renovado com sucesso',
        data: {
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      };
      
    } catch (error: any) {
      console.error('Erro ao renovar token:', error);
      return {
        success: false,
        message: 'Erro ao renovar token'
      };
    }
  }
  
  // Verificar token
  async verifyToken(token: string): Promise<{ valid: boolean; user?: any }> {
    try {
      const decoded = JwtUtils.verifyAccessToken(token);
      
      if (!decoded) {
        return { valid: false };
      }
      
      const user = await this.userRepository.findById(decoded.userId);
      
      if (!user || !user.ativo) {
        return { valid: false };
      }
      
      return { valid: true, user };
      
    } catch (error) {
      return { valid: false };
    }
  }
  
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
