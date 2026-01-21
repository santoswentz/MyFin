import { Request, Response } from 'express';
import { UserService } from '../services/UserService';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // Alterar senha (só próprio usuário)
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      const { newPassword } = req.body;
      const authUserId = req.user?.userId; // Supondo que o middleware adiciona user à request

      // Validação básica
      if (!newPassword) {
        res.status(400).json({
          success: false,
          message: 'Nova senha é obrigatória'
        });
        return;
      }

      // Verificar se o usuário está alterando a própria senha
      // (o middleware isSelfOrAdmin já faz isso, mas é bom dupla verificação)
      if (authUserId !== userId && !req.user?.isAdmin) {
        res.status(403).json({
          success: false,
          message: 'Permissão negada. Você só pode alterar sua própria senha'
        });
        return;
      }

      const result = await this.userService.changePassword(userId, newPassword);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: result.message
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error: any) {
      console.error('Erro no changePassword controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao alterar senha'
      });
    }
  }

  // Restaurar usuário inativo
  async restore(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);

      // Validação de ID
      if (isNaN(userId) || userId <= 0) {
        res.status(400).json({
          success: false,
          message: 'ID de usuário inválido'
        });
        return;
      }

      const result = await this.userService.restoreUser(userId);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: result.message,
          data: result.data
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message
        });
      }
    } catch (error: any) {
      console.error('Erro no restore controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao restaurar usuário'
      });
    }
  }

  // Funções adicionais que você pode precisar:

  // Criar usuário
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      
      const result = await this.userService.createUser(userData);
      
      if (result.success) {
        res.status(201).json({
          success: true,
          message: result.message,
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error: any) {
      console.error('Erro no create controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao criar usuário'
      });
    }
  }

  // Buscar todos os usuários
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = req.query;
      const users = await this.userService.getAllUsers(filters);
      
      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error: any) {
      console.error('Erro no getAll controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao buscar usuários'
      });
    }
  }

  // Buscar usuário por ID
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      
      if (isNaN(userId) || userId <= 0) {
        res.status(400).json({
          success: false,
          message: 'ID de usuário inválido'
        });
        return;
      }

      const user = await this.userService.getUserById(userId);
      
      if (user) {
        res.status(200).json({
          success: true,
          data: user
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }
    } catch (error: any) {
      console.error('Erro no getById controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao buscar usuário'
      });
    }
  }

  // Atualizar usuário
  async update(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      const userData = req.body;

      if (isNaN(userId) || userId <= 0) {
        res.status(400).json({
          success: false,
          message: 'ID de usuário inválido'
        });
        return;
      }

      const result = await this.userService.updateUser(userId, userData);
      
      if (result.success) {
        res.status(200).json({
          success: true,
          message: result.message,
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error: any) {
      console.error('Erro no update controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao atualizar usuário'
      });
    }
  }

  // Deletar usuário
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      const permanent = req.query.permanent === 'true';

      if (isNaN(userId) || userId <= 0) {
        res.status(400).json({
          success: false,
          message: 'ID de usuário inválido'
        });
        return;
      }

      const result = await this.userService.deleteUser(userId, permanent);
      
      if (result.success) {
        res.status(200).json({
          success: true,
          message: result.message
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message
        });
      }
    } catch (error: any) {
      console.error('Erro no delete controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao deletar usuário'
      });
    }
  }

  // Estatísticas de usuários
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await this.userService.getUserStats();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Erro no getStats controller:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor ao buscar estatísticas'
      });
    }
  }
}