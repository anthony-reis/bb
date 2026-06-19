-- ============================================================
-- Trilha BB 2026 — Database Schema
-- ============================================================

-- User profile (single user)
CREATE TABLE IF NOT EXISTS user_profile (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  xp INT DEFAULT 0,
  level INT DEFAULT 1,
  streak INT DEFAULT 0,
  streak_best INT DEFAULT 0,
  daily_questions_goal INT DEFAULT 60,
  daily_minutes_goal INT DEFAULT 180,
  current_cycle_position INT DEFAULT 0,
  last_study_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disciplines
CREATE TABLE IF NOT EXISTS disciplines (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  abbreviation TEXT NOT NULL,
  weight NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  total_lessons INT NOT NULL DEFAULT 0,
  questions_count INT NOT NULL DEFAULT 0,
  accuracy_goal NUMERIC(3,2) NOT NULL DEFAULT 0.80,
  cycle_hours NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  cycle_order INT NOT NULL DEFAULT 0,
  importance NUMERIC(10,4) DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons (PDFs from Estratégia)
CREATE TABLE IF NOT EXISTS lessons (
  id SERIAL PRIMARY KEY,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  sort_order INT NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  weight INT NOT NULL DEFAULT 3,
  phase INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'estudando', 'revisao', 'concluido')),
  pages_total INT DEFAULT 0,
  pages_read INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Edital topics
CREATE TABLE IF NOT EXISTS edital_topics (
  id SERIAL PRIMARY KEY,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  topic_name TEXT NOT NULL,
  covered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question topics (TEC cadernos)
CREATE TABLE IF NOT EXISTS question_topics (
  id SERIAL PRIMARY KEY,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  topic_name TEXT NOT NULL,
  accuracy_goal NUMERIC(3,2) NOT NULL DEFAULT 0.80,
  caderno_size INT DEFAULT 0,
  tec_link TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Study sessions log
CREATE TABLE IF NOT EXISTS study_sessions (
  id SERIAL PRIMARY KEY,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  lesson_id INT REFERENCES lessons(id) ON DELETE SET NULL,
  duration_minutes INT NOT NULL,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  activity_type TEXT DEFAULT 'pdf' CHECK (activity_type IN ('pdf', 'questao', 'video', 'revisao')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question logs
CREATE TABLE IF NOT EXISTS question_logs (
  id SERIAL PRIMARY KEY,
  question_topic_id INT REFERENCES question_topics(id) ON DELETE CASCADE,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  total_questions INT NOT NULL,
  correct_questions INT NOT NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements
CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT DEFAULT '🏆',
  xp_reward INT DEFAULT 0,
  condition_type TEXT NOT NULL,
  condition_value INT NOT NULL,
  unlocked BOOLEAN DEFAULT FALSE,
  unlocked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cycle entries
CREATE TABLE IF NOT EXISTS cycle_entries (
  id SERIAL PRIMARY KEY,
  discipline_id INT REFERENCES disciplines(id) ON DELETE CASCADE,
  cycle_order INT NOT NULL,
  hours NUMERIC(3,1) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Weekly schedule
CREATE TABLE IF NOT EXISTS weekly_schedule (
  id SERIAL PRIMARY KEY,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  hour_start INT NOT NULL,
  hour_end INT NOT NULL,
  activity TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('estudar', 'trabalho', 'refeicao', 'transporte', 'livre', 'dormir', 'afazeres')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON study_sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_question_logs_date ON question_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_lessons_discipline ON lessons(discipline_id);
CREATE INDEX IF NOT EXISTS idx_question_topics_discipline ON question_topics(discipline_id);
CREATE INDEX IF NOT EXISTS idx_edital_topics_discipline ON edital_topics(discipline_id);

-- ============================================================
-- RLS (disable for single user)
-- ============================================================
ALTER TABLE user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE edital_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_schedule ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon (single user, no auth)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN SELECT unnest(ARRAY[
    'user_profile','disciplines','lessons','edital_topics',
    'question_topics','study_sessions','question_logs',
    'achievements','cycle_entries','weekly_schedule'
  ])
  LOOP
    EXECUTE format('CREATE POLICY "allow_all_select" ON %I FOR SELECT USING (true)', tbl);
    EXECUTE format('CREATE POLICY "allow_all_insert" ON %I FOR INSERT WITH CHECK (true)', tbl);
    EXECUTE format('CREATE POLICY "allow_all_update" ON %I FOR UPDATE USING (true) WITH CHECK (true)', tbl);
    EXECUTE format('CREATE POLICY "allow_all_delete" ON %I FOR DELETE USING (true)', tbl);
  END LOOP;
END $$;

-- ============================================================
-- SEED: User Profile
-- ============================================================
INSERT INTO user_profile (id, xp, level, streak, streak_best, daily_questions_goal, daily_minutes_goal, current_cycle_position)
VALUES (1, 0, 1, 0, 0, 60, 180, 0)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SEED: Disciplines (from spreadsheet Ciclos tab)
-- ============================================================
INSERT INTO disciplines (name, abbreviation, weight, total_lessons, questions_count, accuracy_goal, cycle_hours, cycle_order, sort_order) VALUES
('Português', 'POR', 1.5, 12, 10, 0.80, 1.5, 2, 1),
('Inglês', 'ING', 1.0, 7, 5, 0.60, 0.5, 4, 2),
('Matemática', 'MAT', 1.5, 21, 5, 0.60, 1.0, 6, 3),
('Atualidades do Mercado Financeiro', 'AMF', 1.0, 3, 5, 1.00, 0.5, 8, 4),
('Probabilidade e Estatística', 'EST', 1.5, 13, 5, 0.60, 1.5, 10, 5),
('Conhecimentos Bancários', 'CBA', 1.5, 18, 5, 0.80, 1.5, 12, 6),
('Aprendizagem de Máquina', 'APM', 1.5, 2, 3, 0.80, 1.0, 11, 7),
('Banco de Dados', 'BDD', 1.5, 9, 10, 0.80, 1.0, 1, 8),
('Big Data', 'BIG', 1.5, 2, 3, 0.80, 1.0, 3, 9),
('Desenvolvimento Mobile', 'MOB', 1.5, 1, 4, 0.80, 1.0, 5, 10),
('Estrutura de Dados e Algoritmos', 'EDA', 1.5, 3, 3, 0.80, 1.0, 7, 11),
('Ferramentas e Ling. de Prog.', 'FLP', 1.5, 6, 12, 0.80, 1.0, 9, 12);

-- ============================================================
-- SEED: Lessons (PDFs from Estratégia - all 109 lessons)
-- ============================================================

-- Português (12 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='POR'), 1, 'Aula 10 - Concordância nominal e verbal', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 2, 'Aula 11 - Compreensão e interpretação de textos', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 3, 'Aula 00 - Ortografia Oficial', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 4, 'Aula 09 - Regência verbal e nominal. Crase', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 5, 'Aula 01 - Emprego das classes de palavras: substantivos, adjetivos e advérbios', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 6, 'Aula 02 - Emprego das classes de palavras: preposição e conjunção', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 7, 'Aula 03 - Pronomes e colocação pronominal', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 8, 'Aula 06 - Sintaxe da oração (Parte 1)', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 9, 'Aula 07 - Sintaxe da oração (Parte 2)', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 10, 'Aula 08 - Emprego dos sinais de pontuação', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 11, 'Aula 04 - Emprego das classes de palavras: verbos', 2, 2),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 12, 'Aula 05 - Emprego das classes de palavras: verbos (Parte 2)', 2, 2);

-- Inglês (7 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='ING'), 1, 'Aula 00 - Interpretação de textos, Cognatos e Resolução de Provas', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 2, 'Aula 06 - Expressões (Idioms) e Resolução de Provas', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 3, 'Aula 03 - Verbos Frasais e Resolução de provas', 2, 2),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 4, 'Aula 04 - Tempos Verbais (Parte 1)', 2, 2),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 5, 'Aula 05 - Tempos Verbais (Parte 2)', 2, 2),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 6, 'Aula 01 - Substantivos, Artigos, Pronomes e Preposições', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 7, 'Aula 02 - Adjetivos, Advérbios e Afixos', 1, 2);

-- Matemática (21 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 1, 'Aula 04 - Teoria dos Conjuntos', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 2, 'Aula 06 - Operações Básicas; Potenciação e Radiciação', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 3, 'Aula 11 - Porcentagem', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 4, 'Aula 20 - Análise Combinatória (Problemas de Contagem)', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 5, 'Aula 00 - Estruturas Lógicas', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 6, 'Aula 01 - Equivalências Lógicas', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 7, 'Aula 02 - Diagramas Lógicos', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 8, 'Aula 03 - Lógica de Argumentação', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 9, 'Aula 09 - Frações, Razão e Proporção', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 10, 'Aula 10 - Regra de Três Simples e Compostas', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 11, 'Aula 17 - Progressão Aritmética e Geométrica', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 12, 'Aula 18 - Matrizes e Determinantes', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 13, 'Aula 19 - Sistemas Lineares', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 14, 'Aula 05 - Conjuntos Numéricos', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 15, 'Aula 07 - Sistema Legal de Medidas', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 16, 'Aula 08 - Múltiplos e Divisores, MMC e MDC', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 17, 'Aula 12 - Introdução ao Estudo das Funções', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 18, 'Aula 13 - Função Afim (1º Grau)', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 19, 'Aula 14 - Função Quadrática (2º Grau)', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 20, 'Aula 15 - Função Exponencial', 1, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 21, 'Aula 16 - Função Logarítmica', 1, 2);

-- Atualidades do Mercado Financeiro (3 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 1, 'Aula 00 - Bancos na Era Digital, Internet/Mobile banking, Open banking, Fintechs, Funções da moeda', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 2, 'Aula 01 - Shadow banking, Correspondentes bancários, Transformação digital', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 3, 'Aula 02 - Arranjos de pagamentos, PIX, Marketplace', 4, 1);

-- Probabilidade e Estatística (13 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='EST'), 1, 'Aula 01 - Médias', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 2, 'Aula 02 - Mediana', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 3, 'Aula 03 - Moda', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 4, 'Aula 06 - Probabilidade', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 5, 'Aula 07 - Variáveis Aleatórias Discretas', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 6, 'Aula 08 - Distribuições Discretas de Probabilidade', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 7, 'Aula 09 - Variáveis Contínuas', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 8, 'Aula 10 - Distribuições Contínuas', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 9, 'Aula 04 - Medidas de Variabilidade ou Dispersão', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 10, 'Aula 12 - Regressão Linear Simples', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 11, 'Aula 00 - Apresentação de Dados', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 12, 'Aula 11 - Teoria da Amostragem', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 13, 'Aula 05 - Análise Combinatória (já coberta em MAT)', 1, 2);

-- Conhecimentos Bancários (18 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 1, 'Aula 00 - Sistema Financeiro Nacional e Mercado financeiro', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 2, 'Aula 01 - Moeda e política monetária', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 3, 'Aula 02 - Orçamento público, títulos do Tesouro e dívida pública', 1, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 4, 'Aula 03 - Produtos Bancários', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 5, 'Aula 04 - Mercado de capitais', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 6, 'Aula 05 - Mercado de Câmbio', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 7, 'Aula 06 - Mercado interbancário e bancário', 2, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 8, 'Aula 07 - Garantias do Sistema Financeiro Nacional', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 9, 'Aula 08 - Lavagem de dinheiro', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 10, 'Aula 09 - Autorregulação bancária e Normativos SARB', 1, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 11, 'Aula 10 - Sigilo Bancário', 2, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 12, 'Aula 11 - LGPD', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 13, 'Aula 12 - Legislação anticorrupção', 2, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 14, 'Aula 13 - Segurança cibernética', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 15, 'Aula 14 - Ética, moral, valores e virtudes', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 16, 'Aula 15 - Ética (Parte I - Conceitos Gerais)', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 17, 'Aula 16 - Ética (Parte II - Código de Ética BB)', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 18, 'Aula 17 - Política de Responsabilidade Socioambiental do BB', 1, 1);

-- Aprendizagem de Máquina (2 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='APM'), 1, 'Aula 07 - Fundamentos e algoritmos supervisionados/não supervisionados', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 2, 'Aula 11 - Processamento de linguagem natural', 2, 2);

-- Banco de Dados (9 lessons — ordered by weight from spreadsheet)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 1, 'Aula 04 - Linguagem SQL2008', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 2, 'Aula 05 - Data Warehouse', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 3, 'Aula 00 - Conceitos de BD e SGBD', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 4, 'Aula 01 - Modelagem conceitual (Entidade-Relacionamento)', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 5, 'Aula 02 - Modelo relacional de dados', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 6, 'Aula 03 - Normalização', 3, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 7, 'Aula 10 - NoSQL e MongoDB', 2, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 8, 'Aula 12 - PostgreSQL', 1, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 9, 'Aula 09 - Mineração de Dados', 4, 1);

-- Big Data (2 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 1, 'Aula 08 - Big Data: Fundamentos e técnicas de preparação de dados', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 2, 'Aula 09 - Mineração de Dados', 4, 1);

-- Desenvolvimento Mobile (1 lesson)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 1, 'Aula 07 - Dev Mobile: Java/Kotlin, Swift, React Native, Android, iOS', 5, 1);

-- Estrutura de Dados e Algoritmos (2 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 1, 'Aula 01 - Busca, Ordenação, Lista, Pilha, Fila e Árvore (Parte 1)', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 2, 'Aula 02 - Busca, Ordenação, Lista, Pilha, Fila e Árvore (Parte 2)', 5, 1);

-- Ferramentas e Linguagens de Programação (6 lessons)
INSERT INTO lessons (discipline_id, sort_order, title, weight, phase) VALUES
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 1, 'Aula 04 - Java (SE 11)', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 2, 'Aula 08 - Python 3.9.X (Pandas, NumPy, etc.) - Parte 1', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 3, 'Aula 09 - Python 3.9.X - Parte 2', 5, 1),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 4, 'Aula 05 - Java (EE 8)', 4, 1),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 5, 'Aula 06 - TypeScript 4.0', 3, 2),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 6, 'Aula 03 - Ansible', 2, 2);

-- ============================================================
-- SEED: Question Topics (from Dashboard-Questões)
-- ============================================================

-- Português (1 general topic)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='POR'), 'Português (geral)', 0.80, 1);

-- Inglês (1 general topic)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='ING'), 'Inglês (geral)', 0.60, 1);

-- Matemática (11 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Números inteiros, racionais e reais; problemas de contagem', 0.60, 603, 1),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sistema legal de medidas', 0.60, 603, 2),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Razões, proporções, regra de três, porcentagens', 0.60, 1005, 3),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Lógica proposicional', 0.60, 1005, 4),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Noções de conjuntos', 0.60, 804, 5),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Relações e funções; exponenciais e logarítmicas', 0.60, 201, 6),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Matrizes', 0.60, 201, 7),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Determinantes', 0.60, 201, 8),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sistemas lineares', 0.60, 201, 9),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sequências', 0.60, 201, 10),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Progressões aritméticas e geométricas', 0.60, 603, 11);

-- Atualidades do Mercado Financeiro (15 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Bancos na Era Digital', 1.00, 402, 1),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Internet banking', 1.00, 402, 2),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Mobile banking', 1.00, 402, 3),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Open banking', 1.00, 402, 4),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Novos modelos de negócios', 1.00, 402, 5),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Fintechs, startups e big techs', 1.00, 402, 6),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Shadow banking', 1.00, 402, 7),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Funções da moeda', 1.00, 402, 8),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Blockchain, bitcoin e criptomoedas', 1.00, 402, 9),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Marketplace', 1.00, 402, 10),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Correspondentes bancários', 1.00, 402, 11),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Arranjos de pagamentos', 1.00, 402, 12),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'PIX', 1.00, 402, 13),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Segmentação e interações digitais', 1.00, 402, 14),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Transformação digital no SFN', 1.00, 402, 15);

-- Probabilidade e Estatística (10 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Representação tabular e gráfica', 0.60, 1005, 1),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Medidas de tendência central e dispersão', 0.60, 1005, 2),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Variáveis aleatórias e distribuição de probabilidade', 0.60, 1005, 3),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Teorema de Bayes', 0.60, 1005, 4),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Probabilidade condicional', 0.60, 1005, 5),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'População e amostra', 0.60, 1005, 6),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Variância e covariância', 0.60, 1005, 7),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Correlação linear simples', 0.60, 1005, 8),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Distribuição binomial e normal', 0.60, 1005, 9),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Noções de amostragem e inferência', 0.60, 1005, 10);

-- Conhecimentos Bancários (24 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Sistema Financeiro Nacional', 0.80, 1005, 1),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado financeiro e desdobramentos', 0.80, 1005, 2),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Moeda e política monetária', 0.80, 1005, 3),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Orçamento público e dívida pública', 0.80, 1005, 4),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Produtos Bancários', 0.80, 1005, 5),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado de capitais', 0.80, 1005, 6),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado de Câmbio', 0.80, 1005, 7),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Regimes de taxas de câmbio', 0.80, 1005, 8),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Taxas de câmbio nominais e reais', 0.80, 1005, 9),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Impactos das taxas de câmbio', 0.80, 1005, 10),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Diferencial de juros e fluxo de capitais', 0.80, 1005, 11),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado interbancário', 0.80, 1005, 12),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado bancário', 0.80, 1005, 13),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Taxas de juros e curva de juros', 0.80, 1005, 14),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Garantias do SFN', 0.80, 1005, 15),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Lavagem de dinheiro', 0.80, 1005, 16),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Autorregulação bancária e SARB', 0.80, 1005, 17),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Sigilo Bancário', 0.80, 1005, 18),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'LGPD', 0.80, 1005, 19),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Legislação anticorrupção', 0.80, 1005, 20),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Segurança cibernética', 0.80, 1005, 21),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Ética aplicada e Código de Ética BB', 0.80, 1005, 22),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Responsabilidade Socioambiental BB', 0.80, 1005, 23),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'ASG (Ambiental, Social e Governança)', 0.80, 1005, 24);

-- Aprendizagem de Máquina (3 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Fundamentos básicos', 0.80, 1072, 1),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Algoritmos supervisionados e não supervisionados', 0.80, 1340, 2),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Processamento de linguagem natural', 0.80, 536, 3);

-- Banco de Dados (7 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'NoSQL e MongoDB', 0.80, 1005, 1),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Linguagem SQL', 0.80, 1675, 2),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Conceitos de BD e SGBD', 0.80, 1340, 3),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Data Warehouse', 0.80, 1340, 4),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Modelagem conceitual (ER)', 0.80, 1340, 5),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Modelo relacional e normalização', 0.80, 1340, 6),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'PostgreSQL', 0.80, 1005, 7);

-- Big Data (1 topic)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 'Fundamentos e técnicas de preparação de dados', 0.80, 1340, 1);

-- Desenvolvimento Mobile (4 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'Java/Kotlin e Swift', 0.80, 1005, 1),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'React Native', 0.80, 603, 2),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'Android API 30', 0.80, 603, 3),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'iOS xCode 10', 0.80, 603, 4);

-- Estrutura de Dados (3 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Busca sequencial e binária', 0.80, 804, 1),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Ordenação (bolha, seleção, inserção)', 0.80, 1005, 2),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Lista, pilha, fila e árvore binária', 0.80, 1005, 3);

-- Ferramentas e Linguagens de Programação (4 topics)
INSERT INTO question_topics (discipline_id, topic_name, accuracy_goal, caderno_size, sort_order) VALUES
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Java (SE 11 e EE 8)', 0.80, 1340, 1),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Python 3.9.X e bibliotecas', 0.80, 1675, 2),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'TypeScript 4.0', 0.80, 1005, 3),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Ansible', 0.80, 670, 4);

-- ============================================================
-- SEED: Edital Topics (from MAPEAMENTO_EDITAL_TEC)
-- ============================================================

INSERT INTO edital_topics (discipline_id, topic_name) VALUES
-- Matemática
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Números inteiros, racionais e reais; contagem'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sistema legal de medidas'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Razões, proporções, regra de três, porcentagens'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Lógica proposicional'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Noções de conjuntos'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Relações e funções; exponenciais e logarítmicas'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Matrizes'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Determinantes'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sistemas lineares'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Sequências'),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 'Progressões aritméticas e geométricas'),
-- Português
((SELECT id FROM disciplines WHERE abbreviation='POR'), 'Compreensão e interpretação de textos'),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 'Ortografia, acentuação e emprego de classes de palavras'),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 'Concordância, regência e crase'),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 'Sintaxe e pontuação'),
-- Inglês
((SELECT id FROM disciplines WHERE abbreviation='ING'), 'Compreensão e interpretação de textos em língua inglesa'),
-- Atualidades do MF
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Bancos na Era Digital: tendências e desafios'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Internet e Mobile banking'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Open banking'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Novos modelos de negócios, fintechs e big techs'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Shadow banking'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Funções da moeda'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Blockchain, bitcoin e criptomoedas'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Marketplace'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Correspondentes bancários'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Arranjos de pagamentos'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'PIX'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Segmentação e interações digitais'),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 'Transformação digital no SFN'),
-- Probabilidade e Estatística
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Representação tabular e gráfica'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Medidas de tendência central e dispersão'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Variáveis aleatórias e distribuição de probabilidade'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Teorema de Bayes'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Probabilidade condicional'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'População e amostra'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Variância e covariância'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Correlação linear simples'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Distribuição binomial e normal'),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 'Amostragem e inferência estatística'),
-- Conhecimentos Bancários
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Sistema Financeiro Nacional'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado financeiro e desdobramentos'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Moeda e política monetária'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Orçamento público e dívida pública'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Produtos Bancários'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado de capitais'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado de Câmbio'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Regimes de taxas de câmbio'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Taxas de câmbio nominais e reais'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Impactos das taxas de câmbio'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Diferencial de juros e fluxo de capitais'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado interbancário'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Mercado bancário'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Taxas de juros e curva de juros'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Garantias do SFN'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Lavagem de dinheiro'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Autorregulação bancária e SARB'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Sigilo Bancário'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'LGPD'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Legislação anticorrupção'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Segurança cibernética'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Ética aplicada e Código de Ética BB'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'Responsabilidade Socioambiental BB'),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 'ASG'),
-- Aprendizagem de Máquina
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Fundamentos básicos'),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Algoritmos supervisionados e não supervisionados'),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 'Processamento de linguagem natural'),
-- Banco de Dados
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Conceitos de BD e SGBD'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Modelagem conceitual (ER)'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Modelo relacional e normalização'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Linguagem SQL'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'Data Warehouse'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'NoSQL e MongoDB'),
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 'PostgreSQL'),
-- Big Data
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 'Fundamentos e técnicas de preparação de dados'),
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 'Mineração de dados'),
-- Desenvolvimento Mobile
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'Java/Kotlin e Swift'),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'React Native'),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'Android'),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 'iOS'),
-- Estrutura de Dados
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Busca sequencial e binária'),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Ordenação'),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 'Lista, pilha, fila e árvore binária'),
-- Ferramentas e Linguagens
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Java (SE 11 e EE 8)'),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Python 3.9.X e bibliotecas'),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'TypeScript 4.0'),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 'Ansible');

-- ============================================================
-- SEED: Cycle Entries (from Ciclos sheet rows 17-28)
-- ============================================================
INSERT INTO cycle_entries (discipline_id, cycle_order, hours) VALUES
((SELECT id FROM disciplines WHERE abbreviation='BDD'), 1, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='POR'), 2, 1.5),
((SELECT id FROM disciplines WHERE abbreviation='BIG'), 3, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='ING'), 4, 0.5),
((SELECT id FROM disciplines WHERE abbreviation='MOB'), 5, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='MAT'), 6, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='EDA'), 7, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='AMF'), 8, 0.5),
((SELECT id FROM disciplines WHERE abbreviation='FLP'), 9, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='EST'), 10, 1.5),
((SELECT id FROM disciplines WHERE abbreviation='APM'), 11, 1.0),
((SELECT id FROM disciplines WHERE abbreviation='CBA'), 12, 1.5);

-- ============================================================
-- SEED: Weekly Schedule
-- ============================================================
-- 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun

-- Weekdays (Mon-Fri = 0-4)
DO $$
BEGIN
  FOR d IN 0..4 LOOP
    INSERT INTO weekly_schedule (day_of_week, hour_start, hour_end, activity, category) VALUES
      (d, 6, 7, 'Café + transporte', 'transporte'),
      (d, 7, 8, 'Transporte', 'transporte'),
      (d, 8, 12, 'Trabalho', 'trabalho'),
      (d, 12, 14, 'Almoço', 'refeicao'),
      (d, 14, 18, 'Trabalho', 'trabalho'),
      (d, 18, 19, 'Deslocamento', 'transporte'),
      (d, 19, 20, 'Deslocamento', 'transporte'),
      (d, 20, 21, 'Jantar + Afazeres', 'refeicao'),
      (d, 21, 23, 'Estudar', 'estudar'),
      (d, 23, 24, 'Estudar/Dormir', 'estudar');
  END LOOP;
END $$;

-- Saturday (5)
INSERT INTO weekly_schedule (day_of_week, hour_start, hour_end, activity, category) VALUES
  (5, 6, 8, 'Dormir', 'dormir'),
  (5, 8, 12, 'Afazeres', 'afazeres'),
  (5, 12, 14, 'Almoço', 'refeicao'),
  (5, 14, 19, 'Estudar', 'estudar'),
  (5, 19, 24, 'Livre', 'livre');

-- Sunday (6)
INSERT INTO weekly_schedule (day_of_week, hour_start, hour_end, activity, category) VALUES
  (6, 6, 8, 'Dormir', 'dormir'),
  (6, 8, 12, 'Afazeres', 'afazeres'),
  (6, 12, 14, 'Almoço', 'refeicao'),
  (6, 14, 19, 'Estudar', 'estudar'),
  (6, 19, 24, 'Livre', 'livre');

-- ============================================================
-- SEED: Achievements
-- ============================================================
INSERT INTO achievements (key, title, description, icon, xp_reward, condition_type, condition_value) VALUES
  ('streak_7', 'Primeira ofensiva', '7 dias seguidos de estudo', '🔥', 100, 'streak', 7),
  ('streak_14', 'Duas semanas firme', '14 dias seguidos', '🔥', 200, 'streak', 14),
  ('streak_30', 'Streak de 30', '30 dias seguidos', '🔥', 500, 'streak', 30),
  ('questions_100', 'Centenário', '100 questões respondidas', '📝', 100, 'total_questions', 100),
  ('questions_500', 'Maratonista', '500 questões respondidas', '🏃', 300, 'total_questions', 500),
  ('questions_1000', 'Milhar', '1.000 questões respondidas', '🎯', 500, 'total_questions', 1000),
  ('level_5', 'Subiu pra Nível 5', 'Alcançou nível 5', '⭐', 0, 'level', 5),
  ('level_10', 'Subiu pra Nível 10', 'Alcançou nível 10', '🌟', 0, 'level', 10),
  ('edital_25', 'Quarto do edital', '25% dos tópicos cobertos', '📋', 200, 'edital_pct', 25),
  ('edital_50', 'Meio edital', '50% dos tópicos cobertos', '📋', 400, 'edital_pct', 50),
  ('edital_75', 'Quase lá', '75% dos tópicos cobertos', '📋', 600, 'edital_pct', 75),
  ('edital_100', 'Edital completo', '100% dos tópicos cobertos', '🏆', 1000, 'edital_pct', 100),
  ('hours_50', 'Dedicação', '50 horas de estudo', '⏰', 200, 'total_hours', 50),
  ('hours_100', 'Centurião', '100 horas de estudo', '⏰', 400, 'total_hours', 100),
  ('accuracy_80', 'Precisão alta', '80%+ de acerto geral', '🎯', 300, 'accuracy', 80);
