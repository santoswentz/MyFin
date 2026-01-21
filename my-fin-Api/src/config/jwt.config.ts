
import dotenv from 'dotenv';

dotenv.config();

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'default_secret_change_this',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'default_refresh_secret',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
};

// Validação - verificar se as chaves estão configuradas
if (jwtConfig.secret === 'default_secret_change_this') {
  console.warn('⚠️  ATENÇÃO: JWT_SECRET não configurado! Use uma chave segura em produção.');
}