-- ============================================
-- BANCO DE DADOS: PLANEJAMENTO FINANCEIRO
-- ============================================

-- Criar o banco de dados
CREATE DATABASE IF NOT EXISTS planejamento_financeiro
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE planejamento_financeiro;

-- ============================================
-- TABELA: usuarios
-- ============================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    data_nascimento DATE,
    foto_perfil VARCHAR(255),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acesso TIMESTAMP NULL,
    ativo BOOLEAN DEFAULT TRUE,
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: categorias
-- ============================================
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nome VARCHAR(50) NOT NULL,
    tipo ENUM('receita', 'despesa') NOT NULL,
    cor VARCHAR(7) DEFAULT '#3498db',
    icone VARCHAR(50),
    descricao TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_tipo (usuario_id, tipo)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: contas
-- ============================================
CREATE TABLE contas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    tipo ENUM('corrente', 'poupanca', 'investimento', 'carteira', 'outro') NOT NULL,
    saldo_inicial DECIMAL(15, 2) DEFAULT 0.00,
    saldo_atual DECIMAL(15, 2) DEFAULT 0.00,
    banco VARCHAR(100),
    agencia VARCHAR(20),
    numero_conta VARCHAR(50),
    cor VARCHAR(7) DEFAULT '#2ecc71',
    ativo BOOLEAN DEFAULT TRUE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (usuario_id)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: transacoes
-- ============================================
CREATE TABLE transacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    conta_id INT NOT NULL,
    categoria_id INT NOT NULL,
    tipo ENUM('receita', 'despesa', 'transferencia') NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    valor DECIMAL(15, 2) NOT NULL,
    data_transacao DATE NOT NULL,
    data_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    forma_pagamento ENUM('dinheiro', 'debito', 'credito', 'pix', 'boleto', 'transferencia', 'outro'),
    observacoes TEXT,
    anexo VARCHAR(255),
    recorrente BOOLEAN DEFAULT FALSE,
    parcelado BOOLEAN DEFAULT FALSE,
    num_parcelas INT DEFAULT 1,
    parcela_atual INT DEFAULT 1,
    efetivada BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (conta_id) REFERENCES contas(id) ON DELETE RESTRICT,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT,
    INDEX idx_usuario_data (usuario_id, data_transacao),
    INDEX idx_conta (conta_id),
    INDEX idx_categoria (categoria_id),
    INDEX idx_tipo (tipo)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: orcamentos
-- ============================================
CREATE TABLE orcamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    categoria_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    valor_planejado DECIMAL(15, 2) NOT NULL,
    valor_gasto DECIMAL(15, 2) DEFAULT 0.00,
    mes INT NOT NULL,
    ano INT NOT NULL,
    alerta_percentual INT DEFAULT 80,
    observacoes TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE,
    UNIQUE KEY uk_orcamento (usuario_id, categoria_id, mes, ano),
    INDEX idx_periodo (mes, ano)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: metas_financeiras
-- ============================================
CREATE TABLE metas_financeiras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    valor_alvo DECIMAL(15, 2) NOT NULL,
    valor_atual DECIMAL(15, 2) DEFAULT 0.00,
    data_inicio DATE NOT NULL,
    data_alvo DATE NOT NULL,
    data_conclusao DATE NULL,
    status ENUM('em_andamento', 'concluida', 'cancelada') DEFAULT 'em_andamento',
    prioridade ENUM('baixa', 'media', 'alta') DEFAULT 'media',
    categoria VARCHAR(50),
    imagem VARCHAR(255),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_status (usuario_id, status)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: investimentos
-- ============================================
CREATE TABLE investimentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    tipo ENUM('acoes', 'renda_fixa', 'fundos', 'criptomoedas', 'imoveis', 'outro') NOT NULL,
    instituicao VARCHAR(100),
    valor_investido DECIMAL(15, 2) NOT NULL,
    valor_atual DECIMAL(15, 2) NOT NULL,
    rentabilidade_percentual DECIMAL(8, 2),
    data_aplicacao DATE NOT NULL,
    data_vencimento DATE,
    liquidez ENUM('diaria', 'mensal', 'anual', 'vencimento') DEFAULT 'diaria',
    risco ENUM('baixo', 'medio', 'alto') DEFAULT 'medio',
    observacoes TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_tipo (usuario_id, tipo)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: cartoes_credito
-- ============================================
CREATE TABLE cartoes_credito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    bandeira ENUM('visa', 'mastercard', 'elo', 'amex', 'hipercard', 'outro') NOT NULL,
    limite_total DECIMAL(15, 2) NOT NULL,
    limite_disponivel DECIMAL(15, 2) NOT NULL,
    dia_fechamento INT NOT NULL,
    dia_vencimento INT NOT NULL,
    banco VARCHAR(100),
    ultimos_digitos VARCHAR(4),
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (usuario_id)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: faturas_cartao
-- ============================================
CREATE TABLE faturas_cartao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cartao_id INT NOT NULL,
    mes_referencia INT NOT NULL,
    ano_referencia INT NOT NULL,
    valor_total DECIMAL(15, 2) NOT NULL,
    valor_pago DECIMAL(15, 2) DEFAULT 0.00,
    data_vencimento DATE NOT NULL,
    data_pagamento DATE NULL,
    status ENUM('aberta', 'fechada', 'paga', 'atrasada') DEFAULT 'aberta',
    FOREIGN KEY (cartao_id) REFERENCES cartoes_credito(id) ON DELETE CASCADE,
    UNIQUE KEY uk_fatura (cartao_id, mes_referencia, ano_referencia),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================
-- TABELA: lembretes
-- ============================================
CREATE TABLE lembretes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    titulo VARCHAR(100) NOT NULL,
    descricao TEXT,
    data_lembrete DATE NOT NULL,
    hora_lembrete TIME,
    tipo ENUM('pagamento', 'recebimento', 'investimento', 'outro') DEFAULT 'outro',
    prioridade ENUM('baixa', 'media', 'alta') DEFAULT 'media',
    notificado BOOLEAN DEFAULT FALSE,
    concluido BOOLEAN DEFAULT FALSE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_data (usuario_id, data_lembrete)
) ENGINE=InnoDB;

-- ============================================
-- INSERIR DADOS DE EXEMPLO
-- ============================================

-- Usuário exemplo
INSERT INTO usuarios (nome, email, senha, telefone, data_nascimento) VALUES
('João Silva', 'joao@email.com', '$2y$10$exemplo_hash_senha', '(11) 98765-4321', '1990-05-15');

-- Categorias padrão de despesas
INSERT INTO categorias (usuario_id, nome, tipo, cor, icone) VALUES
(1, 'Alimentação', 'despesa', '#e74c3c', 'utensils'),
(1, 'Transporte', 'despesa', '#3498db', 'car'),
(1, 'Moradia', 'despesa', '#9b59b6', 'home'),
(1, 'Saúde', 'despesa', '#2ecc71', 'heartbeat'),
(1, 'Educação', 'despesa', '#f39c12', 'graduation-cap'),
(1, 'Lazer', 'despesa', '#1abc9c', 'gamepad'),
(1, 'Vestuário', 'despesa', '#e67e22', 'tshirt');

-- Categorias padrão de receitas
INSERT INTO categorias (usuario_id, nome, tipo, cor, icone) VALUES
(1, 'Salário', 'receita', '#27ae60', 'money-bill'),
(1, 'Freelance', 'receita', '#16a085', 'laptop'),
(1, 'Investimentos', 'receita', '#8e44ad', 'chart-line'),
(1, 'Outros', 'receita', '#95a5a6', 'plus-circle');

-- Contas exemplo
INSERT INTO contas (usuario_id, nome, tipo, saldo_inicial, saldo_atual, banco) VALUES
(1, 'Conta Corrente', 'corrente', 5000.00, 5000.00, 'Banco do Brasil'),
(1, 'Poupança', 'poupanca', 10000.00, 10000.00, 'Caixa Econômica'),
(1, 'Carteira', 'carteira', 500.00, 500.00, NULL);

-- Transações exemplo
INSERT INTO transacoes (usuario_id, conta_id, categoria_id, tipo, descricao, valor, data_transacao, forma_pagamento) VALUES
(1, 1, 8, 'receita', 'Salário Mensal', 5000.00, '2026-01-05', 'transferencia'),
(1, 1, 1, 'despesa', 'Supermercado', 350.00, '2026-01-08', 'debito'),
(1, 1, 2, 'despesa', 'Uber', 45.00, '2026-01-10', 'pix'),
(1, 3, 1, 'despesa', 'Lanche', 25.00, '2026-01-11', 'dinheiro');

-- Orçamento exemplo
INSERT INTO orcamentos (usuario_id, categoria_id, nome, valor_planejado, mes, ano) VALUES
(1, 1, 'Orçamento Alimentação Janeiro', 1000.00, 1, 2026),
(1, 2, 'Orçamento Transporte Janeiro', 500.00, 1, 2026);

-- Meta financeira exemplo
INSERT INTO metas_financeiras (usuario_id, nome, descricao, valor_alvo, valor_atual, data_inicio, data_alvo, prioridade) VALUES
(1, 'Viagem para Europa', 'Juntar dinheiro para viagem de férias', 15000.00, 2000.00, '2026-01-01', '2026-12-31', 'alta'),
(1, 'Fundo de Emergência', 'Reserva financeira para emergências', 30000.00, 10000.00, '2026-01-01', '2026-06-30', 'alta');

-- ============================================
-- VIEWS ÚTEIS
-- ============================================

-- View: Resumo financeiro do mês atual
CREATE VIEW v_resumo_mensal AS
SELECT 
    u.id as usuario_id,
    u.nome as usuario,
    MONTH(t.data_transacao) as mes,
    YEAR(t.data_transacao) as ano,
    SUM(CASE WHEN t.tipo = 'receita' THEN t.valor ELSE 0 END) as total_receitas,
    SUM(CASE WHEN t.tipo = 'despesa' THEN t.valor ELSE 0 END) as total_despesas,
    SUM(CASE WHEN t.tipo = 'receita' THEN t.valor ELSE -t.valor END) as saldo
FROM usuarios u
LEFT JOIN transacoes t ON u.id = t.usuario_id
GROUP BY u.id, MONTH(t.data_transacao), YEAR(t.data_transacao);

-- View: Gastos por categoria
CREATE VIEW v_gastos_categoria AS
SELECT 
    u.id as usuario_id,
    c.nome as categoria,
    c.tipo,
    c.cor,
    COUNT(t.id) as total_transacoes,
    SUM(t.valor) as total_gasto
FROM usuarios u
JOIN categorias c ON u.id = c.usuario_id
LEFT JOIN transacoes t ON c.id = t.categoria_id
WHERE c.tipo = 'despesa'
GROUP BY u.id, c.id;

-- View: Saldo total de contas
CREATE VIEW v_saldo_total AS
SELECT 
    u.id as usuario_id,
    u.nome as usuario,
    SUM(co.saldo_atual) as saldo_total_contas,
    COUNT(co.id) as total_contas
FROM usuarios u
LEFT JOIN contas co ON u.id = co.usuario_id AND co.ativo = TRUE
GROUP BY u.id;

-- ============================================
-- PROCEDURES ÚTEIS
-- ============================================

DELIMITER //

-- Procedure: Atualizar saldo da conta
CREATE PROCEDURE atualizar_saldo_conta(
    IN p_conta_id INT,
    IN p_valor DECIMAL(15,2),
    IN p_tipo_operacao ENUM('adicionar', 'subtrair')
)
BEGIN
    IF p_tipo_operacao = 'adicionar' THEN
        UPDATE contas SET saldo_atual = saldo_atual + p_valor WHERE id = p_conta_id;
    ELSE
        UPDATE contas SET saldo_atual = saldo_atual - p_valor WHERE id = p_conta_id;
    END IF;
END //

-- Procedure: Calcular progresso da meta
CREATE PROCEDURE calcular_progresso_meta(IN p_meta_id INT)
BEGIN
    SELECT 
        m.nome,
        m.valor_alvo,
        m.valor_atual,
        ROUND((m.valor_atual / m.valor_alvo) * 100, 2) as percentual_concluido,
        m.valor_alvo - m.valor_atual as valor_faltante,
        DATEDIFF(m.data_alvo, CURDATE()) as dias_restantes
    FROM metas_financeiras m
    WHERE m.id = p_meta_id;
END //

DELIMITER ;

-- ============================================
-- TRIGGERS
-- ============================================

DELIMITER //

-- Trigger: Atualizar saldo ao inserir transação
CREATE TRIGGER trg_atualizar_saldo_insert
AFTER INSERT ON transacoes
FOR EACH ROW
BEGIN
    IF NEW.tipo = 'receita' THEN
        UPDATE contas SET saldo_atual = saldo_atual + NEW.valor WHERE id = NEW.conta_id;
    ELSEIF NEW.tipo = 'despesa' THEN
        UPDATE contas SET saldo_atual = saldo_atual - NEW.valor WHERE id = NEW.conta_id;
    END IF;
END //

-- Trigger: Atualizar valor gasto no orçamento
CREATE TRIGGER trg_atualizar_orcamento
AFTER INSERT ON transacoes
FOR EACH ROW
BEGIN
    IF NEW.tipo = 'despesa' THEN
        UPDATE orcamentos 
        SET valor_gasto = valor_gasto + NEW.valor
        WHERE categoria_id = NEW.categoria_id 
        AND mes = MONTH(NEW.data_transacao)
        AND ano = YEAR(NEW.data_transacao)
        AND usuario_id = NEW.usuario_id;
    END IF;
END //

DELIMITER ;
 