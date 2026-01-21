import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config();

// Validação das variáveis obrigatórias
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Variável de ambiente ${envVar} não está definida!`);
  }
}

// Configurações do pool
const poolConfig = {
  host: process.env.DB_HOST!,
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME!,
  waitForConnections: process.env.DB_WAIT_FOR_CONNECTIONS === 'true',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  queueLimit: 0,
};

// Cria o pool
export const pool = mysql.createPool(poolConfig);

// Função para testar a conexão
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('✅ Conexão com o banco de dados estabelecida!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco de dados:', error);
    return false;
  }
}

// Função para fechar o pool (útil ao encerrar a aplicação)
export async function closePool(): Promise<void> {
  try {
    await pool.end();
    console.log('✅ Pool de conexões fechado!');
  } catch (error) {
    console.error('❌ Erro ao fechar pool:', error);
  }
}