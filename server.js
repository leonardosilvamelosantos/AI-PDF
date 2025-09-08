import express from "express";
import multer from "multer";
import fs from "fs";
import OpenAI from "openai";
import dotenv from "dotenv";
import mammoth from "mammoth";

dotenv.config();
const app = express();
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos PDF e DOCX são permitidos'), false);
    }
  },
  limits: {
    fileSize: 15 * 1024 * 1024 // 15MB limite para DOCX (podem ser maiores)
  }
});

// Middleware para parsear JSON
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 🔹 Extrai texto cru do PDF com melhor processamento
async function extractTextFromPDF(filePath) {
  try {
    console.log(`📂 Lendo arquivo: ${filePath}`);

    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      throw new Error(`Arquivo não encontrado: ${filePath}`);
    }

    // Verificar tamanho do arquivo
    const stats = fs.statSync(filePath);
    console.log(`📊 Tamanho do arquivo: ${stats.size} bytes`);

    // Import dinâmico para evitar problemas na inicialização
    const pdf = (await import('pdf-parse-fixed')).default;
    const buffer = fs.readFileSync(filePath);
    console.log(`🔄 Buffer criado com ${buffer.length} bytes`);

    const data = await pdf(buffer);

    // Melhorar o processamento do texto extraído
    let rawText = data.text;

    // Log das primeiras linhas para verificar estrutura
    const lines = rawText.split('\n').slice(0, 10);
    console.log('📄 Primeiras linhas do PDF:');
    lines.forEach((line, i) => {
      if (line.trim()) {
        console.log(`  ${i + 1}: ${line.substring(0, 80)}${line.length > 80 ? '...' : ''}`);
      }
    });

    // Procurar por padrões comuns de seções
    const sectionPatterns = [
      /desenvolvimento|atividades|metodologia|procedimentos|passo.?passo|sequência/i,
      /etapa|passo|fase|atividade/i,
      /\d+\.\s+|•\s+|\*\s+/g
    ];

    let hasStepsSection = false;
    sectionPatterns.forEach(pattern => {
      if (pattern.test(rawText)) {
        console.log(`✅ Padrão encontrado: ${pattern}`);
        if (pattern.source.includes('passo|etapa|fase')) {
          hasStepsSection = true;
        }
      }
    });

    if (hasStepsSection) {
      console.log('🎯 Seção de passos identificada no PDF');
    } else {
      console.log('⚠️ Seção de passos pode não estar clara no PDF');
    }

    console.log(`📝 Texto extraído: ${rawText.length} caracteres`);

    // Adicionar informações sobre estrutura do documento
    const enhancedText = `
ESTRUTURA DO DOCUMENTO:
- Total de caracteres: ${rawText.length}
- Número de linhas: ${rawText.split('\n').length}
- Possui seção de passos: ${hasStepsSection ? 'SIM' : 'NÃO'}

CONTEÚDO EXTRAÍDO:
${rawText}
`;

    console.log('🔧 Texto enhanced preparado para IA');
    return enhancedText;

  } catch (error) {
    console.error('❌ Erro detalhado ao extrair texto do PDF:', error);
    console.error('Stack trace:', error.stack);
    throw new Error(`Falha na extração de texto do PDF: ${error.message}`);
  }
}

// 🔹 Extrai texto cru do DOCX com processamento otimizado
async function extractTextFromDOCX(filePath) {
  try {
    console.log(`📂 Lendo arquivo DOCX: ${filePath}`);

    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      throw new Error(`Arquivo não encontrado: ${filePath}`);
    }

    // Verificar tamanho do arquivo
    const stats = fs.statSync(filePath);
    console.log(`📊 Tamanho do arquivo: ${stats.size} bytes`);

    // Ler o buffer do arquivo
    const buffer = fs.readFileSync(filePath);
    console.log(`🔄 Buffer criado com ${buffer.length} bytes`);

    // Extrair texto usando mammoth
    const result = await mammoth.extractRawText({ buffer: buffer });

    // Obter o texto extraído
    let rawText = result.value;

    // Log das primeiras linhas para verificar estrutura
    const lines = rawText.split('\n').slice(0, 10);
    console.log('📄 Primeiras linhas do DOCX:');
    lines.forEach((line, i) => {
      if (line.trim()) {
        console.log(`  ${i + 1}: ${line.substring(0, 80)}${line.length > 80 ? '...' : ''}`);
      }
    });

    // Procurar por padrões comuns de seções
    const sectionPatterns = [
      /desenvolvimento|atividades|metodologia|procedimentos|passo.?passo|sequência/i,
      /etapa|passo|fase|atividade/i,
      /\d+\.\s+|•\s+|\*\s+/g
    ];

    let hasStepsSection = false;
    sectionPatterns.forEach(pattern => {
      if (pattern.test(rawText)) {
        console.log(`✅ Padrão encontrado: ${pattern}`);
        if (pattern.source.includes('passo|etapa|fase')) {
          hasStepsSection = true;
        }
      }
    });

    if (hasStepsSection) {
      console.log('🎯 Seção de passos identificada no DOCX');
    } else {
      console.log('⚠️ Seção de passos pode não estar clara no DOCX');
    }

    console.log(`📝 Texto extraído: ${rawText.length} caracteres`);

    // Verificar se houve mensagens de erro na extração
    if (result.messages && result.messages.length > 0) {
      console.log('⚠️ Avisos durante extração:', result.messages);
    }

    // Adicionar informações sobre estrutura do documento
    const enhancedText = `
ESTRUTURA DO DOCUMENTO:
- Total de caracteres: ${rawText.length}
- Número de linhas: ${rawText.split('\n').length}
- Possui seção de passos: ${hasStepsSection ? 'SIM' : 'NÃO'}
- Tipo: DOCX

CONTEÚDO EXTRAÍDO:
${rawText}
`;

    console.log('🔧 Texto enhanced preparado para IA');
    return enhancedText;

  } catch (error) {
    console.error('❌ Erro detalhado ao extrair texto do DOCX:', error);
    console.error('Stack trace:', error.stack);
    throw new Error(`Falha na extração de texto do DOCX: ${error.message}`);
  }
}

// 🔹 Envia texto para a IA e pede JSON padronizado
async function parseWithAI(text) {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'coloque_sua_api_key_aqui') {
    throw new Error('OPENAI_API_KEY não configurada');
  }

  const prompt = `
Você é um organizador de planos de aula especialista em análise de documentos educacionais.

IMPORTANTE: Analise cuidadosamente o texto extraído do documento (PDF ou DOCX) e identifique TODAS as seções do plano de aula, especialmente os PASSOS A PASSO que devem ser extraídos de forma COMPLETA e DETALHADA.

**INSTRUÇÕES ESPECÍFICAS PARA PASSOS A PASSO:**
- Procure por seções como: "Desenvolvimento", "Atividades", "Sequência Didática", "Passo a Passo", "Procedimentos", "Metodologia"
- Cada passo deve ter: número/etapa, descrição detalhada e tempo estimado
- Se não houver tempo especificado, use "N/T" (não informado)
- Mantenha a ordem original dos passos do documento
- Seja específico e detalhado nas descrições

**FORMATO DE SAÍDA - APENAS JSON VÁLIDO:**

{
  "titulo": "Título completo do plano de aula",
  "disciplinas": ["Disciplina 1", "Disciplina 2"],
  "publicoAlvo": "Faixa etária e série",
  "duracao": "Tempo total estimado",
  "escola": "Nome da escola (se mencionado no documento)",
  "resumo": "Resumo completo do plano",
  "objetivos": [
    "Objetivo 1 detalhado",
    "Objetivo 2 detalhado"
  ],
  "habilidades": [
    "Habilidade 1 específica",
    "Habilidade 2 específica"
  ],
  "recursos": [
    "Recurso 1 específico",
    "Recurso 2 específico"
  ],
  "passoAPasso": [
    {
      "etapa": 1,
      "descricao": "Descrição completa e detalhada do primeiro passo, incluindo todas as atividades e procedimentos mencionados",
      "tempo": "10 min"
    },
    {
      "etapa": 2,
      "descricao": "Descrição completa e detalhada do segundo passo, incluindo todas as atividades e procedimentos mencionados",
      "tempo": "15 min"
    }
  ],
  "criteriosAvaliacao": [
    "Critério 1 específico",
    "Critério 2 específico"
  ]
}

**IMPORTANTE:**
- Analise TODO o texto fornecido
- Não omita nenhum passo dos procedimentos
- Mantenha as descrições originais mas organizadas
- Garanta que todos os passos estão incluídos na sequência correta

Texto do PDF para análise:
"""${text}"""
`;

  try {
    console.log('🤖 Enviando para IA - Tamanho do texto:', text.length);
    console.log('📋 Texto enviado (primeiros 500 caracteres):', text.substring(0, 500) + '...');

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1, // Reduzido para mais consistência
      max_tokens: 4000, // Aumentado para respostas mais completas
      response_format: { type: "json_object" }, // força JSON válido
    });

    const rawResponse = response.choices[0].message.content;
    console.log('📥 Resposta bruta da IA:', rawResponse);

    const parsedResponse = JSON.parse(rawResponse);
    console.log('✅ JSON parseado - Passos encontrados:', parsedResponse.passoAPasso?.length || 0);

    // Log detalhado dos passos a passo
    if (parsedResponse.passoAPasso && parsedResponse.passoAPasso.length > 0) {
      console.log('📋 Detalhes dos passos:');
      parsedResponse.passoAPasso.forEach((passo, index) => {
        console.log(`  ${index + 1}. Etapa ${passo.etapa}: ${passo.descricao?.substring(0, 100)}... (${passo.tempo})`);
      });
    } else {
      console.log('⚠️ Nenhum passo a passo foi identificado!');
    }

    return parsedResponse;
  } catch (error) {
    console.error('❌ Erro na API OpenAI:', error);
    console.error('Stack trace:', error.stack);
    throw new Error('Erro ao processar texto com IA: ' + error.message);
  }
}

// 🔹 Endpoint de saúde
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "PDF Parser API"
  });
});

// 🔹 Endpoint principal para processamento de PDFs
app.post("/parse-plan", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Nenhum arquivo foi enviado" });
    }

    const filePath = req.file.path;
    const fileType = req.file.mimetype;
    console.log(`📄 Processando: ${req.file.originalname} (${fileType})`);

    // Determinar o tipo de arquivo e extrair texto apropriadamente
    let rawText;
    if (fileType === 'application/pdf') {
      rawText = await extractTextFromPDF(filePath);
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
               fileType === 'application/msword') {
      rawText = await extractTextFromDOCX(filePath);
    } else {
      throw new Error(`Tipo de arquivo não suportado: ${fileType}`);
    }

    // Normalização e processamento com IA
    const cleanText = normalizeText(rawText);
    const structuredPlan = await parseWithAI(cleanText);

    // Limpeza do arquivo temporário
    fs.unlinkSync(filePath);

    console.log(`✅ Processamento concluído: ${req.file.originalname}`);
    res.json(structuredPlan);

  } catch (err) {
    console.error('❌ Erro no processamento:', err.message);

    // Limpeza em caso de erro
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // Determinar mensagem de erro baseada no tipo de arquivo
    let errorMessage = "Erro ao processar o arquivo";
    if (req.file?.mimetype === 'application/pdf') {
      errorMessage = "Erro ao processar o PDF";
    } else if (req.file?.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
               req.file?.mimetype === 'application/msword') {
      errorMessage = "Erro ao processar o DOCX";
    }

    res.status(500).json({
      error: errorMessage,
      details: err.message
    });
  }
});

// 🔹 Função auxiliar para normalização de texto
function normalizeText(text) {
  return text
    .replace(/\r/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// 🔹 Tratamento unificado de erros
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const messages = {
      'LIMIT_FILE_SIZE': 'Arquivo muito grande. Limite: 15MB para DOCX, 10MB para PDF',
      'LIMIT_UNEXPECTED_FILE': 'Tipo de arquivo não permitido'
    };
    return res.status(400).json({
      error: messages[error.code] || 'Erro no upload do arquivo'
    });
  }

  if (error.message?.includes('PDF') || error.message?.includes('DOCX') || error.message?.includes('suportado')) {
    return res.status(400).json({ error: error.message });
  }

  next(error);
});

// 🔹 Servir arquivos estáticos (HTML, CSS, JS)
import path from "path";
import { fileURLToPath } from 'url';
import PlanoDatabase from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname)));

// 🔹 Middleware para logging de requisições
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// 🔹 API Routes para Planos de Aula

// Listar todos os planos
app.get('/api/planos', (req, res) => {
  try {
    const planos = PlanoDatabase.listarPlanos();
    res.json({ success: true, data: planos });
  } catch (error) {
    console.error('Erro ao listar planos:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Buscar planos
app.get('/api/planos/buscar', (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, data: [] });
    }

    const planos = PlanoDatabase.buscarPlanos(q.trim());
    res.json({ success: true, data: planos });
  } catch (error) {
    console.error('Erro ao buscar planos:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Obter um plano específico
app.get('/api/planos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const plano = PlanoDatabase.obterPlano(parseInt(id));

    if (!plano) {
      return res.status(404).json({ success: false, error: 'Plano não encontrado' });
    }

    res.json({ success: true, data: plano });
  } catch (error) {
    console.error('Erro ao obter plano:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Criar novo plano
app.post('/api/planos', (req, res) => {
  try {
    const planoData = req.body;

    // Validação básica
    if (!planoData.titulo || planoData.titulo.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Título é obrigatório' });
    }

    const resultado = PlanoDatabase.salvarPlano(planoData);

    if (resultado.success) {
      res.status(201).json({
        success: true,
        message: 'Plano salvo com sucesso',
        id: resultado.id
      });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    console.error('Erro ao salvar plano:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Atualizar plano existente
app.put('/api/planos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const planoData = req.body;

    // Verificar se o plano existe
    const planoExistente = PlanoDatabase.obterPlano(parseInt(id));
    if (!planoExistente) {
      return res.status(404).json({ success: false, error: 'Plano não encontrado' });
    }

    // Validação básica
    if (!planoData.titulo || planoData.titulo.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Título é obrigatório' });
    }

    const resultado = PlanoDatabase.atualizarPlano(parseInt(id), planoData);

    if (resultado.success) {
      res.json({ success: true, message: 'Plano atualizado com sucesso' });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    console.error('Erro ao atualizar plano:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Excluir plano
app.delete('/api/planos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const resultado = PlanoDatabase.excluirPlano(parseInt(id));

    if (resultado.success) {
      res.json({ success: true, message: 'Plano excluído com sucesso' });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    console.error('Erro ao excluir plano:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Estatísticas
app.get('/api/estatisticas', (req, res) => {
  try {
    const stats = PlanoDatabase.obterEstatisticas();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Configurações
app.get('/api/configuracoes/:chave', (req, res) => {
  try {
    const { chave } = req.params;
    const valor = PlanoDatabase.obterConfiguracao(chave);
    res.json({ success: true, data: { chave, valor } });
  } catch (error) {
    console.error('Erro ao obter configuração:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

app.post('/api/configuracoes', (req, res) => {
  try {
    const { chave, valor } = req.body;

    if (!chave) {
      return res.status(400).json({ success: false, error: 'Chave é obrigatória' });
    }

    const resultado = PlanoDatabase.salvarConfiguracao(chave, valor || '');

    if (resultado.success) {
      res.json({ success: true, message: 'Configuração salva com sucesso' });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    console.error('Erro ao salvar configuração:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Backup do banco
app.get('/api/backup', (req, res) => {
  try {
    const resultado = PlanoDatabase.fazerBackup();

    if (resultado.success) {
      res.json({
        success: true,
        message: 'Backup criado com sucesso',
        path: resultado.path
      });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    console.error('Erro ao fazer backup:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// 🔹 Rota para página inicial com lista de formulários
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>📚 Sistema de Planos de Aula - Portal</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            margin: 0;
            padding: 20px;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            font-weight: 300;
        }
        .header p {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        .content {
            padding: 40px;
        }
        .card-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .card {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 10px;
            padding: 25px;
            text-align: center;
            transition: all 0.3s ease;
            cursor: pointer;
        }
        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            border-color: #3498db;
        }
        .card i {
            font-size: 3rem;
            color: #3498db;
            margin-bottom: 15px;
        }
        .card h3 {
            color: #2c3e50;
            margin-bottom: 10px;
            font-size: 1.3rem;
        }
        .card p {
            color: #7f8c8d;
            font-size: 0.9rem;
            margin-bottom: 15px;
        }
        .btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 12px 25px;
            border-radius: 6px;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s ease;
            font-size: 0.9rem;
        }
        .btn:hover {
            background: #2980b9;
            transform: translateY(-2px);
        }
        .status {
            background: #d4edda;
            color: #155724;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            border: 1px solid #c3e6cb;
        }
        .status i {
            margin-right: 10px;
        }
        @media (max-width: 768px) {
            .card-grid {
                grid-template-columns: 1fr;
            }
            .header h1 {
                font-size: 2rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1><i class="fas fa-graduation-cap"></i> Sistema de Planos de Aula</h1>
            <p>Portal de acesso aos formulários e ferramentas de extração de PDFs</p>
        </div>

        <div class="content">
            <div class="status">
                <i class="fas fa-check-circle"></i>
                <strong>Servidor Online!</strong> API funcionando corretamente na porta 3000
            </div>

            <div class="card-grid">
                <div class="card" onclick="window.open('formulario-inteligente.html', '_blank')" style="border: 3px solid #3498db; background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%); transform: scale(1.05);">
                    <i class="fas fa-brain"></i>
                    <h3>🤖 Formulário Inteligente</h3>
                    <p style="font-weight: bold; color: #2c3e50; font-size: 1.1rem;">Sistema completo com IA integrada</p>
                    <small style="color: #27ae60; font-weight: bold;">✨ Processamento automático de PDFs</small><br>
                    <small style="color: #27ae60; font-weight: bold;">🎨 Interface moderna e intuitiva</small><br>
                    <small style="color: #27ae60; font-weight: bold;">💾 Salvamento automático</small>
                    <a href="formulario-inteligente.html" class="btn" target="_blank" style="margin-top: 15px; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);">
                        <i class="fas fa-rocket"></i> Usar Formulário Inteligente
                    </a>
                </div>
            </div>

            <div style="text-align: center; margin-top: 30px;">
                <h3><i class="fas fa-rocket"></i> Como Usar o Formulário Inteligente</h3>
                <p style="color: #7f8c8d; margin-bottom: 20px; font-size: 1.1rem;">
                    Sistema completo para criação e edição de planos de aula
                </p>
                <div style="background: linear-gradient(135deg, #f8f9fa 0%, #f0f2f5 100%); padding: 25px; border-radius: 15px; text-align: left; border: 1px solid #dee2e6;">
                    <h4 style="color: #3498db; margin-bottom: 15px;"><i class="fas fa-magic"></i> Funcionalidades Principais:</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-robot" style="color: #27ae60;"></i>
                            <span>Processamento com IA</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-edit" style="color: #3498db;"></i>
                            <span>Edição em tempo real</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-save" style="color: #f39c12;"></i>
                            <span>Salvamento automático</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-download" style="color: #9b59b6;"></i>
                            <span>Múltiplas exportações</span>
                        </div>
                    </div>
                    <h4 style="color: #3498db; margin-bottom: 15px;"><i class="fas fa-list-ol"></i> Como usar:</h4>
                    <ol style="color: #2c3e50; padding-left: 20px; line-height: 1.6;">
                        <li><strong>Upload:</strong> Arraste um PDF ou clique para selecionar</li>
                        <li><strong>Processamento:</strong> A IA extrairá automaticamente os dados</li>
                        <li><strong>Edição:</strong> Ajuste as informações conforme necessário</li>
                        <li><strong>Visualização:</strong> Veja uma prévia formatada do plano</li>
                        <li><strong>Exportação:</strong> Baixe em JSON, PDF ou outros formatos</li>
                    </ol>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
  `);
});

// 🔹 Servir arquivos da pasta uploads (para visualização de PDFs originais)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// 🔹 Endpoint de saúde
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 🔹 Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📋 Portal disponível em: http://localhost:${PORT}`);
});
