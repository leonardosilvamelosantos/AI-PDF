# 📚 Sistema de Planos de Aula com IA

Sistema completo para criação, edição e gerenciamento de planos de aula com processamento inteligente de PDFs usando Inteligência Artificial.

## ✨ Funcionalidades Principais

- 🤖 **Processamento com IA** - Extração automática de dados de PDFs
- 📝 **Editor Inteligente** - Interface moderna para criação e edição
- 💾 **Banco de Dados** - Armazenamento persistente com SQLite
- 📤 **Exportação** - Múltiplos formatos (PDF, DOCX, TXT)
- 🎨 **Interface Moderna** - Design minimalista e responsivo
- 🔍 **Busca Avançada** - Localização rápida de planos
- 📊 **Estatísticas** - Acompanhamento de uso do sistema

## 🚀 Como Usar

### 1. Instalação
```bash
# Clone o repositório
git clone <url-do-repositorio>
cd aipdf

# Instale as dependências
npm install
```

### 2. Configuração
1. Configure sua chave da OpenAI no arquivo `.env`:
```
OPENAI_API_KEY=sua_chave_aqui
```

### 3. Executar
```bash
npm start
```

O sistema estará disponível em `http://localhost:3000`

## 🎯 Interface do Sistema

### Página Inicial
- Design minimalista e centralizado
- Acesso direto ao formulário inteligente
- Status do servidor em tempo real

### Formulário Inteligente
- **Upload de PDFs**: Arraste e solte ou clique para selecionar
- **Processamento Automático**: IA extrai dados automaticamente
- **Edição em Tempo Real**: Ajuste informações conforme necessário
- **Visualização**: Prévia formatada do plano
- **Salvamento**: Persistência automática no banco de dados

### Gerenciamento de Planos
- Lista todos os planos cadastrados
- Busca por título, disciplina ou conteúdo
- Edição e exclusão de planos
- Exportação em lote

## 📋 Estrutura de Dados

```json
{
  "titulo": "Nome do plano de aula",
  "disciplinas": ["Matemática", "Física"],
  "publicoAlvo": "3º ano do Ensino Médio",
  "duracao": "50 minutos",
  "escola": "Nome da escola",
  "resumo": "Descrição breve do plano",
  "objetivos": ["Objetivo 1", "Objetivo 2"],
  "habilidades": ["Habilidade 1", "Habilidade 2"],
  "recursos": ["Recurso 1", "Recurso 2"],
  "passoAPasso": [
    {
      "etapa": 1,
      "descricao": "Descrição da etapa",
      "tempo": "10 min"
    }
  ],
  "criteriosAvaliacao": ["Critério 1", "Critério 2"]
}
```

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **SQLite** - Banco de dados
- **OpenAI GPT-4** - Processamento de IA
- **Multer** - Upload de arquivos
- **PDF-parse** - Extração de texto

### Frontend
- **HTML5/CSS3** - Interface moderna
- **JavaScript ES6+** - Funcionalidades interativas
- **Font Awesome** - Ícones
- **jsPDF** - Geração de PDFs
- **DOCX** - Geração de documentos Word

## 📡 API Endpoints

### Planos de Aula
- `GET /api/planos` - Listar todos os planos
- `GET /api/planos/:id` - Obter plano específico
- `POST /api/planos` - Criar novo plano
- `PUT /api/planos/:id` - Atualizar plano
- `DELETE /api/planos/:id` - Excluir plano
- `GET /api/planos/buscar?q=termo` - Buscar planos

### Sistema
- `GET /health` - Status do servidor
- `GET /api/estatisticas` - Estatísticas do sistema
- `GET /api/backup` - Criar backup do banco

### Processamento
- `POST /parse-plan` - Processar PDF com IA

## 🗄️ Banco de Dados

### Estrutura
- **planos_aula** - Armazenamento dos planos
- **configuracoes** - Configurações do sistema
- **Backup automático** - Sistema de backup integrado

### Características
- ✅ Persistente e confiável
- ✅ Consultas otimizadas
- ✅ Transações ACID
- ✅ Backup automático

## 🎨 Design System

### Paleta de Cores
- **Primária**: `#667eea` (Azul moderno)
- **Secundária**: `#764ba2` (Roxo elegante)
- **Sucesso**: `#48bb78` (Verde)
- **Perigo**: `#f56565` (Vermelho)

### Características Visuais
- Design minimalista e limpo
- Gradientes suaves
- Sombras modernas
- Bordas arredondadas
- Efeitos hover elegantes
- Totalmente responsivo

## 📱 Responsividade

O sistema é totalmente responsivo e funciona perfeitamente em:
- 💻 Desktop
- 📱 Tablets
- 📱 Smartphones

## 🔒 Segurança

- Validação de tipos de arquivo
- Limite de tamanho de upload
- Sanitização de dados
- Remoção automática de arquivos temporários

## 🚀 Funcionalidades Avançadas

### Processamento Inteligente
- Extração automática de dados de PDFs
- Análise contextual com IA
- Estruturação inteligente de informações
- Fallback para extração manual

### Exportação
- **PDF**: Documentos formatados para impressão
- **DOCX**: Documentos editáveis no Word
- **TXT**: Texto simples para compatibilidade
- **Exportação em lote**: Múltiplos planos simultaneamente

### Gerenciamento
- Busca avançada por conteúdo
- Filtros por disciplina e data
- Estatísticas de uso
- Sistema de backup

## 📊 Estatísticas do Sistema

O sistema fornece estatísticas em tempo real:
- Total de planos cadastrados
- Planos criados hoje
- Média de caracteres por resumo
- Último plano criado

## 🧪 Testando o Sistema

### 1. Upload de PDF
- Arraste um PDF para a área de upload
- Ou clique para selecionar um arquivo
- Aguarde o processamento automático

### 2. Edição Manual
- Ajuste os dados extraídos
- Adicione informações adicionais
- Salve o plano

### 3. Gerenciamento
- Visualize todos os planos
- Busque por conteúdo específico
- Edite ou exclua conforme necessário

## 📁 Estrutura do Projeto

```
aipdf/
├── server.js                 # Servidor principal
├── database.js              # Gerenciamento do banco
├── formulario-inteligente.html # Interface principal
├── package.json             # Dependências
├── planos_aula.db          # Banco de dados
├── uploads/                # Arquivos temporários
└── README.md              # Esta documentação
```

## 🔧 Desenvolvimento

### Scripts Disponíveis
```bash
npm start          # Iniciar servidor
npm run dev        # Desenvolvimento com auto-reload
```

### Variáveis de Ambiente
```env
OPENAI_API_KEY=sua_chave_aqui
PORT=3000
```

## 📈 Roadmap

- [ ] Autenticação de usuários
- [ ] Compartilhamento de planos
- [ ] Templates personalizáveis
- [ ] Integração com Google Drive
- [ ] App mobile
- [ ] Relatórios avançados

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

## 🆘 Suporte

Para suporte ou dúvidas:
- Abra uma issue no GitHub
- Consulte a documentação da API
- Verifique os logs do servidor

---

**Desenvolvido com ❤️ para facilitar a criação de planos de aula**