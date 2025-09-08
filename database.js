import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Caminho do banco de dados
const DB_PATH = path.join(process.cwd(), 'planos_aula.db');

// Garantir que o diretório existe
const DB_DIR = path.dirname(DB_PATH);
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Criar conexão com o banco
const db = new Database(DB_PATH);

// Habilitar WAL mode para melhor performance
db.pragma('journal_mode = WAL');

// Criar tabelas se não existirem
db.exec(`
  CREATE TABLE IF NOT EXISTS planos_aula (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    disciplinas TEXT,
    publico_alvo TEXT,
    duracao TEXT,
    resumo TEXT,
    objetivos TEXT, -- JSON string
    habilidades TEXT, -- JSON string
    recursos TEXT, -- JSON string
    criterios_avaliacao TEXT, -- JSON string
    passo_a_passo TEXT, -- JSON string
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    arquivo_original TEXT,
    status TEXT DEFAULT 'ativo'
  );

  CREATE TABLE IF NOT EXISTS configuracoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chave TEXT UNIQUE NOT NULL,
    valor TEXT,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Índices para melhor performance
  CREATE INDEX IF NOT EXISTS idx_planos_titulo ON planos_aula(titulo);
  CREATE INDEX IF NOT EXISTS idx_planos_data_criacao ON planos_aula(data_criacao);
  CREATE INDEX IF NOT EXISTS idx_planos_status ON planos_aula(status);
`);

// Migração: adicionar coluna escola se não existir
try {
  const tableInfo = db.prepare("PRAGMA table_info(planos_aula)").all();
  const hasEscolaColumn = tableInfo.some(column => column.name === 'escola');

  if (!hasEscolaColumn) {
    console.log('🔄 Adicionando coluna escola à tabela planos_aula...');
    db.exec('ALTER TABLE planos_aula ADD COLUMN escola TEXT');
    console.log('✅ Coluna escola adicionada com sucesso!');
  }
} catch (error) {
  console.error('Erro durante migração:', error);
}

// Prepared statements para operações CRUD
const statements = {
  // Planos
  insertPlano: db.prepare(`
    INSERT INTO planos_aula (
      titulo, disciplinas, publico_alvo, duracao, escola, resumo,
      objetivos, habilidades, recursos, criterios_avaliacao, passo_a_passo,
      arquivo_original
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  updatePlano: db.prepare(`
    UPDATE planos_aula SET
      titulo = ?, disciplinas = ?, publico_alvo = ?, duracao = ?, escola = ?, resumo = ?,
      objetivos = ?, habilidades = ?, recursos = ?, criterios_avaliacao = ?, passo_a_passo = ?,
      data_atualizacao = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  getPlanoById: db.prepare("SELECT * FROM planos_aula WHERE id = ? AND status = 'ativo'"),

  getAllPlanos: db.prepare(`
    SELECT id, titulo, disciplinas, publico_alvo, duracao, data_criacao, data_atualizacao
    FROM planos_aula
    WHERE status = 'ativo'
    ORDER BY data_atualizacao DESC
  `),

  deletePlano: db.prepare(`
    UPDATE planos_aula SET status = 'deletado', data_atualizacao = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  searchPlanos: db.prepare(`
    SELECT id, titulo, disciplinas, publico_alvo, duracao, data_criacao, data_atualizacao
    FROM planos_aula
    WHERE status = 'ativo'
    AND (titulo LIKE ? OR resumo LIKE ? OR disciplinas LIKE ?)
    ORDER BY data_atualizacao DESC
  `),

  // Configurações
  getConfig: db.prepare('SELECT valor FROM configuracoes WHERE chave = ?'),
  setConfig: db.prepare(`
    INSERT OR REPLACE INTO configuracoes (chave, valor, data_atualizacao)
    VALUES (?, ?, CURRENT_TIMESTAMP)
  `),

  // Estatísticas
  getStats: db.prepare(`
    SELECT
      COUNT(*) as total_planos,
      COUNT(CASE WHEN date(data_criacao) = date('now') THEN 1 END) as planos_hoje,
      AVG(LENGTH(resumo)) as media_resumo,
      MAX(data_criacao) as ultimo_plano
    FROM planos_aula
    WHERE status = 'ativo'
  `)
};

// Funções de interface
export const PlanoDatabase = {
  // CRUD Planos
  salvarPlano: (planoData) => {
    try {
      // Preparar os parâmetros
      const params = [
        planoData.titulo || '',
        Array.isArray(planoData.disciplinas) ? planoData.disciplinas.join(', ') : (planoData.disciplinas || ''),
        planoData.publicoAlvo || '',
        planoData.duracao || '',
        planoData.escola || '',
        planoData.resumo || '',
        JSON.stringify(planoData.objetivos || []),
        JSON.stringify(planoData.habilidades || []),
        JSON.stringify(planoData.recursos || []),
        JSON.stringify(planoData.criteriosAvaliacao || []),
        JSON.stringify(planoData.passoAPasso || []),
        planoData.arquivoOriginal || ''
      ];

      const result = statements.insertPlano.run(...params);

      return { success: true, id: result.lastInsertRowid };
    } catch (error) {
      console.error('Erro ao salvar plano:', error);
      return { success: false, error: error.message };
    }
  },

  atualizarPlano: (id, planoData) => {
    try {
      // Preparar os parâmetros na ordem correta
      const params = [
        planoData.titulo || '',
        Array.isArray(planoData.disciplinas) ? planoData.disciplinas.join(', ') : (planoData.disciplinas || ''),
        planoData.publicoAlvo || '',
        planoData.duracao || '',
        planoData.escola || '',
        planoData.resumo || '',
        JSON.stringify(planoData.objetivos || []),
        JSON.stringify(planoData.habilidades || []),
        JSON.stringify(planoData.recursos || []),
        JSON.stringify(planoData.criteriosAvaliacao || []),
        JSON.stringify(planoData.passoAPasso || []),
        parseInt(id)
      ];

      const result = statements.updatePlano.run(...params);

      return { success: result.changes > 0 };
    } catch (error) {
      console.error('Erro ao atualizar plano:', error);
      return { success: false, error: error.message };
    }
  },

  obterPlano: (id) => {
    try {
      const row = statements.getPlanoById.get(id);
      if (!row) return null;

      // Parse JSON fields usando os nomes corretos do banco
      return {
        ...row,
        // Converte nomes do banco (snake_case) para JavaScript (camelCase)
        publicoAlvo: row.publico_alvo,
        criteriosAvaliacao: JSON.parse(row.criterios_avaliacao || '[]'),
        passoAPasso: JSON.parse(row.passo_a_passo || '[]'),
        objetivos: JSON.parse(row.objetivos || '[]'),
        habilidades: JSON.parse(row.habilidades || '[]'),
        recursos: JSON.parse(row.recursos || '[]')
      };
    } catch (error) {
      console.error('Erro ao obter plano:', error);
      return null;
    }
  },

  listarPlanos: () => {
    try {
      const rows = statements.getAllPlanos.all();
      // Converte nomes do banco para camelCase
      return rows.map(row => ({
        ...row,
        publicoAlvo: row.publico_alvo
      }));
    } catch (error) {
      console.error('Erro ao listar planos:', error);
      return [];
    }
  },

  buscarPlanos: (termo) => {
    try {
      const searchTerm = `%${termo}%`;
      const rows = statements.searchPlanos.all(searchTerm, searchTerm, searchTerm);
      // Converte nomes do banco para camelCase
      return rows.map(row => ({
        ...row,
        publicoAlvo: row.publico_alvo
      }));
    } catch (error) {
      console.error('Erro ao buscar planos:', error);
      return [];
    }
  },

  excluirPlano: (id) => {
    try {
      const result = statements.deletePlano.run(id);
      return { success: result.changes > 0 };
    } catch (error) {
      console.error('Erro ao excluir plano:', error);
      return { success: false, error: error.message };
    }
  },

  // Configurações
  obterConfiguracao: (chave) => {
    try {
      const row = statements.getConfig.get(chave);
      return row ? row.valor : null;
    } catch (error) {
      console.error('Erro ao obter configuração:', error);
      return null;
    }
  },

  salvarConfiguracao: (chave, valor) => {
    try {
      statements.setConfig.run(chave, valor);
      return { success: true };
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
      return { success: false, error: error.message };
    }
  },

  // Estatísticas
  obterEstatisticas: () => {
    try {
      return statements.getStats.get();
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return null;
    }
  },

  // Utilitários
  fechar: () => {
    db.close();
  },

  // Backup do banco
  fazerBackup: () => {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(DB_DIR, `backup_${timestamp}.db`);

      // SQLite não tem backup nativo no better-sqlite3, então copiamos o arquivo
      fs.copyFileSync(DB_PATH, backupPath);

      return { success: true, path: backupPath };
    } catch (error) {
      console.error('Erro ao fazer backup:', error);
      return { success: false, error: error.message };
    }
  },

  // Limpeza de arquivos temporários
  limparUploadsAntigos: (dias = 7) => {
    try {
      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) return;

      const files = fs.readdirSync(uploadsDir);
      const agora = Date.now();
      const limite = dias * 24 * 60 * 60 * 1000; // dias em ms

      files.forEach(file => {
        const filePath = path.join(uploadsDir, file);
        const stats = fs.statSync(filePath);

        if (agora - stats.mtime.getTime() > limite) {
          fs.unlinkSync(filePath);
          console.log(`🗑️ Arquivo antigo removido: ${file}`);
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Erro ao limpar uploads antigos:', error);
      return { success: false, error: error.message };
    }
  }
};

// Cleanup graceful
process.on('exit', () => db.close());
process.on('SIGHUP', () => process.exit(128 + 1));
process.on('SIGINT', () => process.exit(128 + 2));
process.on('SIGTERM', () => process.exit(128 + 15));

export default PlanoDatabase;
