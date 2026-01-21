
import { Request, Response, NextFunction } from 'express';
import { JwtUtils } from '../utils/jwt.utils';
import { TokenPayload } from '../models/Auth';

// Estender interface do Express Request
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export class AuthMiddleware {
  
  // Middleware principal - requer autenticação
  static authenticate(req: Request, res: Response, next: NextFunction) {
    try {
      // Pegar token do header Authorization
      const authHeader = req.headers.authorization;
      
      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: 'Token não fornecido'
        });
      }
      
      // Formato esperado: "Bearer TOKEN"
      const parts = authHeader.split(' ');
      
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
          success: false,
          message: 'Formato de token inválido. Use: Bearer TOKEN'
        });
      }
      
      const token = parts[1];
      
      // Verificar token
      const decoded = JwtUtils.verifyAccessToken(token);
      
      if (!decoded) {
        return res.status(401).json({
          success: false,
          message: 'Token inválido ou expirado'
        });
      }
      
      // Adicionar dados do usuário na requisição
      req.user = decoded;
      
      next();
      
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Erro ao autenticar token'
      });
    }
  }
  
  // Middleware opcional - não bloqueia se não tiver token
  static optional(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader) {
        const parts = authHeader.split(' ');
        
        if (parts.length === 2 && parts[0] === 'Bearer') {
          const token = parts[1];
          const decoded = JwtUtils.verifyAccessToken(token);
          
          if (decoded) {
            req.user = decoded;
          }
        }
      }
      
      next();
      
    } catch (error) {
      next();
    }
  }
  
  // Middleware para verificar se é o próprio usuário
  static isSelfOrAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = parseInt(req.params.id);
      const currentUser = req.user;
      
      if (!currentUser) {
        return res.status(401).json({
          success: false,
          message: 'Não autenticado'
        });
      }
      
      // Permitir se for o próprio usuário ou admin
      // (você pode adicionar verificação de role aqui)
      if (currentUser.userId !== userId && !currentUser.isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Sem permissão para acessar este recurso'
        });
      }
      
      next();
      
    } catch (error) {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }
  }
}
