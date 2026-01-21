
// ============================================
// CONTROLLER - controllers/AuthController.ts
// ============================================

import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';

export class AuthController {
  private service: AuthService;
  
  constructor() {
    this.service = new AuthService();
  }
  
  // POST /api/auth/register
  async register(req: Request, res: Response) {
    try {
      const result = await this.service.register(req.body);
      
      const statusCode = result.success ? 201 : 400;
      res.status(statusCode).json(result);
      
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao registrar usuário'
      });
    }
  }
  
  // POST /api/auth/login
  async login(req: Request, res: Response) {
    try {
      const result = await this.service.login(req.body);
      
      const statusCode = result.success ? 200 : 401;
      res.status(statusCode).json(result);
      
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao fazer login'
      });
    }
  }
  
  // POST /api/auth/refresh
  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token não fornecido'
        });
      }
      
      const result = await this.service.refreshToken(refreshToken);
      
      const statusCode = result.success ? 200 : 401;
      res.status(statusCode).json(result);
      
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao renovar token'
      });
    }
  }
  
  // GET /api/auth/me (rota protegida)
  async getProfile(req: Request, res: Response) {
    try {
      // req.user foi adicionado pelo middleware
      res.json({
        success: true,
        data: req.user
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar perfil'
      });
    }
  }
  
  // POST /api/auth/verify
  async verify(req: Request, res: Response) {
    try {
      const { token } = req.body;
      
      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Token não fornecido'
        });
      }
      
      const result = await this.service.verifyToken(token);
      
      res.json({
        success: result.valid,
        data: result.user
      });
      
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao verificar token'
      });
    }
  }
}
