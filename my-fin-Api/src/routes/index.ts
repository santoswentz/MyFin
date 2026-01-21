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

// ============================================
// COMO USAR NO APP.TS
// ============================================

/*

import express from 'express';
import routes from './routes';

const app = express();

app.use(express.json());

// Usar todas as rotas com prefixo /api
app.use('/api', routes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 http://localhost:${PORT}/api`);
});

*/

// ============================================
// EXEMPLOS DE USO
// ============================================

/*

// 1. REGISTRO
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123",
  "telefone": "(11) 98765-4321"
}

---

// 2. LOGIN
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "password": "senha123"
}

// Resposta (guarde o token):
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}

---

// 3. BUSCAR PERFIL (rota protegida)
GET http://localhost:3000/api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 4. LISTAR USUÁRIOS (rota protegida)
GET http://localhost:3000/api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 5. LISTAR COM PAGINAÇÃO
GET http://localhost:3000/api/users/paginated?page=1&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 6. BUSCAR USUÁRIO POR ID
GET http://localhost:3000/api/users/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 7. CRIAR USUÁRIO
POST http://localhost:3000/api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "nome": "Maria Santos",
  "email": "maria@email.com",
  "senha": "senha123"
}

---

// 8. ATUALIZAR USUÁRIO (só próprio)
PUT http://localhost:3000/api/users/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "nome": "João Silva Updated",
  "telefone": "(11) 99999-9999"
}

---

// 9. ALTERAR SENHA
PATCH http://localhost:3000/api/users/1/password
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "newPassword": "novaSenha123"
}

---

// 10. DELETAR USUÁRIO (soft delete)
DELETE http://localhost:3000/api/users/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 11. DELETAR PERMANENTE
DELETE http://localhost:3000/api/users/1?permanent=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 12. RESTAURAR USUÁRIO
PATCH http://localhost:3000/api/users/1/restore
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 13. ESTATÍSTICAS
GET http://localhost:3000/api/users/stats
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

---

// 14. RENOVAR TOKEN
POST http://localhost:3000/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}

*/