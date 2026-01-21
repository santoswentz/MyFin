import express from 'express';
import Routes from './routes';

const app = express();

app.use(express.json());
app.use('/api', Routes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 API disponível em: http://localhost:${PORT}/api`);
});
