// ============================================
// routes/index.ts - TODAS AS ROTAS
// ============================================

import express, { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { UserController } from '../controllers/UserController';
import { AuthMiddleware } from '../middleware/auth.middleware';

const router: Router = express.Router();

// Inicializar controllers
const authController = new AuthController();
const userController = new UserController();

// ============================================
// ROTAS PÚBLICAS (sem autenticação)
// ============================================

// Rota raiz - Info da API
router.get('/', (req, res) => {
  res.json({
    message: 'API de Planejamento Financeiro',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        refresh: 'POST /api/auth/refresh',
        verify: 'POST /api/auth/verify',
        me: 'GET /api/auth/me (protected)'
      },
      users: {
        list: 'GET /api/users (protected)',
        listPaginated: 'GET /api/users/paginated (protected)',
        getById: 'GET /api/users/:id (protected)',
        create: 'POST /api/users (protected)',
        update: 'PUT /api/users/:id (protected)',
        changePassword: 'PATCH /api/users/:id/password (protected)',
        delete: 'DELETE /api/users/:id (protected)',
        restore: 'PATCH /api/users/:id/restore (protected)',
        stats: 'GET /api/users/stats (protected)'
      }
    }
  });
});

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// ============================================
// ROTAS DE AUTENTICAÇÃO (públicas)
// ============================================

// Registro de novo usuário
router.post('/auth/register', (req, res) => 
  authController.register(req, res)
);

// Login
router.post('/auth/login', (req, res) => 
  authController.login(req, res)
);

// Renovar token (refresh)
router.post('/auth/refresh', (req, res) => 
  authController.refresh(req, res)
);

// Verificar token
router.post('/auth/verify', (req, res) => 
  authController.verify(req, res)
);

// ============================================
// ROTAS DE AUTENTICAÇÃO (protegidas)
// ============================================

// Buscar perfil do usuário logado
router.get('/auth/me', 
  AuthMiddleware.authenticate,
  (req, res) => authController.getProfile(req, res)
);

// ============================================
// ROTAS DE USUÁRIOS (todas protegidas)
// ============================================

// Listar todos os usuários
router.get('/users', 
  AuthMiddleware.authenticate,
  (req, res) => userController.getAll(req, res)
);
 
// Estatísticas de usuários
router.get('/users/stats', 
  AuthMiddleware.authenticate,
  (req, res) => userController.getStats(req, res)
);

// Buscar usuário por ID
router.get('/users/:id', 
  AuthMiddleware.authenticate,
  (req, res) => userController.getById(req, res)
);

// Criar novo usuário
router.post('/users', 
  AuthMiddleware.authenticate,
  (req, res) => userController.create(req, res)
);

// Atualizar usuário (só próprio usuário ou admin)
router.put('/users/:id', 
  AuthMiddleware.authenticate,
  AuthMiddleware.isSelfOrAdmin,
  (req, res) => userController.update(req, res)
);

// Alterar senha (só próprio usuário)
router.patch('/users/:id/password', 
  AuthMiddleware.authenticate,
  AuthMiddleware.isSelfOrAdmin,
  (req, res) => userController.changePassword(req, res)
);

// Restaurar usuário inativo
router.patch('/users/:id/restore', 
  AuthMiddleware.authenticate,
  (req, res) => userController.restore(req, res)
);

// Deletar usuário (soft delete por padrão)
router.delete('/users/:id', 
  AuthMiddleware.authenticate,
  (req, res) => userController.delete(req, res)
);

// ============================================
// ROTA 404 - Não encontrado
// ============================================

router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: '/api (GET) - Lista todos os endpoints'
  });
});

// ============================================
// EXPORTAR ROUTER
// ============================================

export default router;
 