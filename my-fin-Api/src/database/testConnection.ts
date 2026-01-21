import { pool } from './connection';

async function testConnection() {
  try {
    // Tenta obter uma conexão
    const connection = await pool.getConnection();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso!');
    
    // Testa uma query simples
    const [rows] = await connection.query('SELECT 1 + 1 AS resultado');
    console.log('✅ Query de teste executada:', rows);
    
    // Verifica informações do banco
    const [dbInfo] = await connection.query('SELECT DATABASE() as database_name');
    console.log('✅ Banco de dados conectado:', dbInfo);
    
    // Lista as tabelas
    const [tables] = await connection.query('SHOW TABLES');
    console.log('✅ Tabelas disponíveis:', tables);
    
    // Libera a conexão
    connection.release();
    console.log('✅ Conexão liberada com sucesso!');
    
    // Fecha o pool
    await pool.end();
    console.log('✅ Pool de conexões fechado!');
    
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco de dados:');
    console.error(error);
    process.exit(1);
  }
}

testConnection();