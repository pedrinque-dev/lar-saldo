# LarSaldo

Sistema para controle de gastos residenciais, desenvolvido como teste técnico Full Stack. Permite cadastrar pessoas de uma residência, registrar suas transações financeiras (receitas e despesas) e acompanhar o saldo individual e consolidado da casa.

---

## Tecnologias utilizadas

### Back-end
- .NET 8
- ASP.NET Core Web API
- C#
- Entity Framework Core
- SQLite
- Swagger / Swashbuckle

### Front-end
- React 18
- TypeScript
- Vite
- React Router DOM
- Axios
- CSS puro (sem framework de UI), organizado por componente

---

## Estrutura das pastas

```
LarSaldo/
├── backend/
│   ├── Controllers/        # Recebem requisições HTTP e delegam para os Services
│   │   ├── PessoasController.cs
│   │   ├── TransacoesController.cs
│   │   └── TotaisController.cs
│   ├── Services/            # Regras de negócio
│   │   ├── PessoaService.cs
│   │   ├── TransacaoService.cs
│   │   └── TotaisService.cs
│   ├── Models/               # Entidades mapeadas pelo EF Core
│   │   ├── Pessoa.cs
│   │   ├── Transacao.cs
│   │   └── TipoTransacao.cs
│   ├── DTOs/                 # Objetos de entrada/saída da API
│   │   ├── PessoaDtos.cs
│   │   ├── TransacaoDtos.cs
│   │   ├── TotaisDtos.cs
│   │   └── RegraDeNegocioException.cs
│   ├── Data/
│   │   ├── AppDbContext.cs
│   │   └── ExceptionHandlingMiddleware.cs
│   ├── Migrations/            # Geradas pelo EF Core (ver instruções abaixo)
│   ├── Program.cs
│   └── appsettings.json
│
└── frontend/
    └── src/
        ├── components/        # Navbar, Alert, Card (reutilizáveis)
        ├── pages/              # Pessoas, Transacoes, Totais
        ├── services/           # api.ts (Axios) e format.ts
        ├── types/              # Tipagens TypeScript compartilhadas
        ├── styles/             # CSS por componente/página + global.css
        ├── App.tsx
        └── main.tsx
```

---

## Como executar o back-end

Pré-requisito: [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) instalado.

```bash
cd backend
dotnet restore
```

### Gerando as Migrations

O projeto ainda não contém a pasta `Migrations` populada (elas dependem da máquina onde o SDK do EF Core é executado). Gere a migration inicial com:

```bash
dotnet tool install --global dotnet-ef   # apenas se ainda não tiver a ferramenta instalada
dotnet ef migrations add InitialCreate
```

### Criando o banco SQLite

O banco é criado/atualizado automaticamente ao iniciar a aplicação, pois `Program.cs` executa `db.Database.Migrate()` no startup. Se preferir aplicar manualmente antes de rodar:

```bash
dotnet ef database update
```

Isso criará o arquivo `larsaldo.db` na raiz de `backend/`.

### Iniciando a API

```bash
dotnet run
```

A API sobe por padrão em `http://localhost:5000` (e `https://localhost:5001`). O Swagger fica disponível em:

```
http://localhost:5000/swagger
```

---

## Como executar o front-end

Pré-requisito: [Node.js 18+](https://nodejs.org/).

```bash
cd frontend
npm install
cp .env.example .env        # Windows (PowerShell): copy .env.example .env
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

O endereço da API é configurado pela variável de ambiente `VITE_API_URL`, definida em `frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Ajuste essa URL caso o back-end esteja rodando em outra porta.

---

## Endpoints da API

### Pessoas
| Método | Rota                | Descrição                                             |
|--------|----------------------|--------------------------------------------------------|
| GET    | `/api/pessoas`       | Lista todas as pessoas                                  |
| POST   | `/api/pessoas`       | Cadastra uma nova pessoa                                 |
| DELETE | `/api/pessoas/{id}`  | Exclui uma pessoa e todas as transações vinculadas       |

### Transações
| Método | Rota                 | Descrição                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/api/transacoes`     | Lista todas as transações            |
| POST   | `/api/transacoes`     | Cadastra uma nova transação          |

### Totais
| Método | Rota           | Descrição                                                |
|--------|-----------------|------------------------------------------------------------|
| GET    | `/api/totais`   | Retorna receitas, despesas e saldo por pessoa, e o consolidado geral |

---

## Regras de negócio

- **Pessoa possui várias Transações**: relação 1:N configurada no EF Core (`Pessoa.Transacoes`).
- **Cascade Delete**: ao excluir uma Pessoa, todas as Transações vinculadas a ela são removidas automaticamente pelo banco de dados, via `DeleteBehavior.Cascade` configurado em `AppDbContext`.
- **Transação exige Pessoa existente**: antes de salvar, o `TransacaoService` verifica se o `PessoaId` informado existe. Caso não exista, é retornado erro 400 com mensagem explicativa.
- **Menores de 18 anos só podem cadastrar Despesas**: se a pessoa tiver menos de 18 anos e a transação for do tipo `Receita`, a API rejeita a operação com uma mensagem de validação específica.
- **Transações não podem ser editadas ou excluídas**: por definição do escopo do sistema, apenas criação e listagem são permitidas.
- **Cálculo de Totais**: para cada pessoa, `Saldo = Receitas - Despesas`. O consolidado geral soma os valores de todas as pessoas (`TotalReceitas`, `TotalDespesas`, `SaldoLiquido`).

---

## Decisões arquiteturais

- **Separação em camadas**: Controllers não contêm lógica de negócio — eles apenas validam o `ModelState`, chamam o Service correspondente e traduzem o resultado em uma resposta HTTP. Toda regra de negócio (existência de pessoa, restrição de menor de idade, cálculo de totais) vive nos Services.
- **DTOs em vez de expor entidades diretamente**: evita acoplamento entre o modelo de banco de dados e o contrato da API, e permite validações específicas de entrada (`CriarPessoaDto`, `CriarTransacaoDto`) com Data Annotations.
- **Exceção de negócio dedicada**: `RegraDeNegocioException` é lançada pelos Services quando uma regra é violada (pessoa inexistente, menor tentando cadastrar receita, etc.) e é interceptada por um middleware global (`ExceptionHandlingMiddleware`), que a converte em uma resposta 400 com mensagem amigável — mantendo os Controllers livres de blocos `try/catch` repetitivos.
- **Enum `TipoTransacao` serializado como texto**: configurado em `Program.cs` (`JsonStringEnumConverter`) para que a API retorne `"Receita"`/`"Despesa"` em vez de `0`/`1`, facilitando o consumo pelo front-end.
- **SQLite com Migrate automático no startup**: simplifica a execução do teste técnico, sem exigir passos manuais de setup de banco além de gerar a migration inicial.
- **Front-end com Vite**: build mais rápido que Create React App, com suporte nativo a TypeScript e ótimo DX para um projeto desse porte.
- **Serviço HTTP centralizado (`api.ts`)**: todas as chamadas Axios (Pessoas, Transações, Totais) e o tratamento de erros da API ficam em um único arquivo, evitando duplicação de lógica de rede pelas páginas.
- **Componentização mínima e objetiva**: `Navbar`, `Alert` e `Card` são os componentes reutilizados entre as páginas; o restante da interface fica nas próprias páginas para manter o código direto e fácil de acompanhar.
- **Paleta de cores aplicada via CSS Variables**: definidas uma única vez em `global.css` (`--azul-marinho`, `--verde-esmeralda`, `--vermelho-suave`, etc.), garantindo consistência visual em todas as telas.

---

## Resumo do fluxo de uso

1. Cadastre pessoas na página **Pessoas** (nome e idade).
2. Registre receitas e despesas na página **Transações**, selecionando a pessoa responsável.
3. Acompanhe o resultado consolidado na página **Totais**, com cards de resumo e tabela detalhada por pessoa.
