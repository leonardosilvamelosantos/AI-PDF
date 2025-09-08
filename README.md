# 📄 PDF Parser API - Extração de Planos de Aula

API Node.js para extração e análise de conteúdo de PDFs de planos de aula usando IA (OpenAI GPT-4).

## 🚀 Funcionalidades

- ✅ Extração de texto cru de PDFs
- ✅ Normalização de texto (limpeza de quebras de linha e espaços extras)
- ✅ Análise com IA para estruturar dados em JSON
- ✅ Endpoint REST para integração com front-end
- ✅ Validação de arquivos PDF
- ✅ Limite de tamanho de arquivo (10MB)
- ✅ **Banco de dados SQLite persistente**
- ✅ **API completa para CRUD de planos**
- ✅ **Sistema de configurações**
- ✅ **Backup automático do banco**
- ✅ **Totalmente funcional e testado!**

## 🎯 Status do Projeto

✅ **COMPLETO E FUNCIONAL COM BANCO DE DADOS**
- API configurada e funcionando
- Chave OpenAI configurada
- Extração de PDF funcionando
- Processamento com IA funcionando
- **Banco de dados SQLite implementado**
- **API REST completa para planos**
- **Sistema de configurações persistente**
- **Backup e recuperação de dados**
- Testes realizados com sucesso

## 📋 Estrutura do JSON de Saída

```json
{
  "titulo": "Nome do plano de aula",
  "disciplinas": ["Matemática", "Física"],
  "publicoAlvo": "3º ano do Ensino Médio",
  "duracao": "50 minutos",
  "resumo": "Descrição breve do plano",
  "objetivos": ["Objetivo 1", "Objetivo 2"],
  "habilidades": ["Habilidade 1", "Habilidade 2"],
  "recursos": ["Recurso 1", "Recurso 2"],
  "passoAPasso": [
    {"etapa": 1, "descricao": "Descrição da etapa", "tempo": "10 min"},
    {"etapa": 2, "descricao": "Descrição da etapa", "tempo": "15 min"}
  ],
  "criteriosAvaliacao": ["Critério 1", "Critério 2"]
}
```

## 🛠️ Instalação

1. **Clone o repositório e instale as dependências:**
```bash
npm install
```

2. **Configure as variáveis de ambiente:**
   - Edite o arquivo `.env`
   - Adicione sua chave da OpenAI: `OPENAI_API_KEY=sua_chave_aqui`

3. **Inicie o servidor:**
```bash
npm start
# ou para desenvolvimento com auto-reload:
npm run dev
```

O servidor estará rodando em `http://localhost:3000`

## 📡 Endpoints

### GET /health
Verifica o status do servidor.

**Resposta:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "service": "PDF Parser API"
}
```

### POST /parse-plan
Processa um PDF e retorna os dados estruturados.

**Parâmetros:**
- `file`: Arquivo PDF (form-data)

**Exemplo com curl:**
```bash
curl -X POST \
  -F "file=@plano_aula.pdf" \
  http://localhost:3000/parse-plan
```

**Exemplo com JavaScript (fetch):**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

fetch('/parse-plan', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Erro:', error));
```

## 📁 Estrutura do Projeto

```
aipdf/
├── server.js          # Servidor principal
├── package.json       # Dependências e scripts
├── .env              # Variáveis de ambiente
├── uploads/          # Diretório temporário para uploads
└── README.md         # Esta documentação
```

## 🔧 Dependências

- **express**: Framework web para Node.js
- **multer**: Middleware para upload de arquivos
- **pdf-parse**: Biblioteca para extração de texto de PDFs
- **openai**: Cliente oficial da OpenAI
- **dotenv**: Carregamento de variáveis de ambiente

## 🚨 Tratamento de Erros

A API retorna códigos de status apropriados:

- `200`: Sucesso
- `400`: Erro de validação (arquivo inválido, tamanho excessivo)
- `500`: Erro interno do servidor

## 📊 Logs

O servidor gera logs detalhados no console:
- Nome do arquivo processado
- Quantidade de caracteres extraídos
- Status do processamento
- Erros (se ocorrerem)

## 🗄️ **Sistema de Banco de Dados SQLite**

### **Características Técnicas**
- ✅ **Persistente** - Dados salvos permanentemente no arquivo `planos_aula.db`
- ✅ **Rápido** - Consultas otimizadas com índices
- ✅ **Backup automático** - Sistema de backup integrado
- ✅ **Transacional** - Operações seguras com rollback
- ✅ **WAL mode** - Melhor performance concorrente

### **Estrutura das Tabelas**

```sql
-- Planos de aula
CREATE TABLE planos_aula (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  disciplinas TEXT,
  publico_alvo TEXT,
  duracao TEXT,
  resumo TEXT,
  objetivos TEXT,        -- JSON string
  habilidades TEXT,      -- JSON string
  recursos TEXT,         -- JSON string
  criterios_avaliacao TEXT, -- JSON string
  passo_a_passo TEXT,    -- JSON string
  data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  arquivo_original TEXT,
  status TEXT DEFAULT 'ativo'
);

-- Configurações do sistema
CREATE TABLE configuracoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chave TEXT UNIQUE NOT NULL,
  valor TEXT,
  data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **API de Planos**

#### **Operações CRUD**
- `GET /api/planos` - Listar todos os planos
- `GET /api/planos/:id` - Obter plano específico
- `POST /api/planos` - Criar novo plano
- `PUT /api/planos/:id` - Atualizar plano
- `DELETE /api/planos/:id` - Excluir plano (soft delete)

#### **Recursos Avançados**
- `GET /api/planos/buscar?q=termo` - Busca por texto
- `GET /api/estatisticas` - Estatísticas do sistema
- `GET /api/backup` - Criar backup do banco
- `GET /api/configuracoes/:chave` - Obter configuração
- `POST /api/configuracoes` - Salvar configuração

### **Exemplo de Uso da API**

```javascript
// Salvar um plano
const plano = {
  titulo: "Plano de Matemática",
  disciplinas: ["Matemática"],
  objetivos: ["Compreender conceitos básicos", "Aplicar fórmulas"],
  passoAPasso: [
    { etapa: 1, descricao: "Apresentação do tema", tempo: "15 min" },
    { etapa: 2, descricao: "Exercícios práticos", tempo: "30 min" }
  ]
};

fetch('/api/planos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(plano)
})
.then(res => res.json())
.then(data => console.log('Plano salvo:', data));
```

### **Benefícios do SQLite**
- 🔄 **Zero configuração** - Não precisa de servidor separado
- 📁 **Arquivo único** - Fácil backup e migração
- ⚡ **Alta performance** - Consultas otimizadas
- 🔒 **Transações ACID** - Garantia de integridade
- 📊 **SQL padrão** - Consultas avançadas possíveis

## 🔒 Segurança

- Validação de tipo MIME para PDFs
- Limite de tamanho de arquivo (10MB)
- Remoção automática de arquivos temporários
- Sanitização de texto extraído

## 🚀 Como Usar Agora

### 1. Iniciar o Servidor
```bash
npm start
# ou para desenvolvimento:
npm run dev
```

### 2. Testar a API
- Abra `test.html` no navegador para testar via interface web
- Use `exemplo-frontend.html` para ver exemplo de integração completa
- Ou use o script de teste: `node test-api.js`

### 3. Fazer Requisições
```bash
# Testar saúde da API
curl http://localhost:3000/health

# Processar um PDF
curl -X POST -F "file=@plano_aula.pdf" http://localhost:3000/parse-plan
```

### 4. Integrar no seu Front-end
Use o código do arquivo `exemplo-frontend.html` como base para integrar a API no seu formulário.

## 📁 Arquivos do Projeto

- `server.js` - Servidor principal da API
- `test.html` - Interface simples para teste
- `exemplo-frontend.html` - Exemplo completo de integração
- `test-api.js` - Script de teste automatizado
- `README.md` - Esta documentação
- `.env` - Configurações (já configurado com sua chave)

## 🧪 PDFs de Teste Disponíveis

Os PDFs de exemplo estão em:
`C:\Users\lsilv\Documents\ss\backend\uploads\`

- `Dia_dos_Pais__Celebrando_o_Pai_Antonio.pdf`
- `Calculo_de_Trabalho_e_Potencia_em_Situacoes_Cotidianas_com_Aplicacao_de_Formulas.pdf`

## 🧪 Testando com PDFs de Exemplo

Os PDFs de exemplo estão localizados em:
`C:\Users\lsilv\Documents\ss\backend\uploads\`

Arquivos disponíveis:
- `Dia_dos_Pais__Celebrando_o_Pai_Antonio.pdf`
- `Calculo_de_Trabalho_e_Potencia_em_Situacoes_Cotidianas_com_Aplicacao_de_Formulas.pdf`

Para testar, use qualquer um desses arquivos no endpoint `/parse-plan`.
