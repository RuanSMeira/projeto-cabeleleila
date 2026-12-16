# Cabeleleila Leila ✂️

Sistema web de agendamento e gerenciamento de serviços para salão de beleza, desenvolvido para facilitar a marcação de atendimentos pelos clientes e a administração do estabelecimento.

## 📌 Sobre o projeto

O Cabeleleila Leila é uma aplicação web que permite aos clientes consultar serviços, selecionar procedimentos e realizar agendamentos online.

O sistema possui dois perfis de acesso:

- **Cliente (`USER`):** realiza agendamentos, consulta próximos atendimentos e acessa seu histórico.
- **Administrador (`ADMIN`):** gerencia serviços, acompanha agendamentos, atualiza status/datas e consulta o relatório semanal.

> **Organização:** este repositório reúne o backend em Spring Boot (`cabeleleila-backend/`), o frontend em Next.js (`cabeleleila-frontend/`), os scripts/diagrama do banco de dados (`database/`) e a documentação (`docs/`), integrados por meio de uma API REST.

## 🚀 Funcionalidades

### 👤 Área do cliente

- Cadastro e autenticação de usuários via sessão HTTP.
- Visualização dos serviços disponíveis.
- Seleção de múltiplos serviços com cálculo automático de preço total e duração.
- Consulta de horários ocupados/disponíveis por data.
- Realização e confirmação de agendamentos.
- Consulta dos próximos atendimentos.
- Consulta do histórico de atendimentos concluídos.
- Alteração de data e horário do próprio agendamento, respeitando a antecedência mínima de 48 horas.

### ⚙️ Área administrativa

- Acesso exclusivo do administrador (com login separado em `/api/users/admin/login`).
- Visualização do relatório semanal com faturamento, quantidade de agendamentos, serviços realizados e serviço mais utilizado.
- Cadastro, atualização e exclusão de serviços.
- Consulta dos agendamentos dos clientes.
- Atualização do status dos atendimentos (`PENDENTE`, `CONFIRMADO`, `CANCELADO`, `CONCLUIDO`).
- Alteração de datas e horários dos agendamentos dos clientes sem a trava de 48 horas.
- Visualização em calendário administrativo.

## 🛠️ Tecnologias utilizadas

### Backend (`cabeleleila-backend/`)

- Java 21
- Spring Boot 4.2.0
- Spring Web MVC
- Spring Data JPA / Hibernate
- Spring Security (sessão HTTP e BCrypt)
- Bean Validation (`spring-boot-starter-validation`)
- Lombok
- Maven / Maven Wrapper (`mvnw` / `mvnw.cmd`)

### Frontend (`cabeleleila-frontend/`)

- Next.js 16 (App Router + Turbopack)
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React
- Base UI / shadcn

### Banco de dados

- MySQL 8

### Ferramentas

- Node.js e npm
- Git e GitHub
- IntelliJ IDEA

## 🧱 Arquitetura

A aplicação possui frontend e backend separados, integrados por meio de uma API REST com autenticação baseada em sessão e cookies (`credentials: "include"`).

O backend utiliza uma organização baseada em camadas:

- **Model (`model/`):** entidades JPA (`User`, `ServicoSalao`, `Agendamento`, `AgendamentoServico`).
- **Repository (`repository/`):** acesso e persistência dos dados com Spring Data JPA.
- **Service (`service/`):** regras de negócio, validações de horário, conflitos e permissões.
- **Controller (`controller/`):** endpoints REST sob `/api/**`.
- **Config (`config/`):** configuração de segurança/CORS (`SecurityConfig`), inicialização do administrador (`AdminInitializer`) e ajustes de constraints (`SchemaConstraintFixer`).

## 🗄️ Banco de dados

O sistema utiliza MySQL com mapeamento objeto-relacional via Spring Data JPA e Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

Principais entidades:

- `User` (tabela `users`)
- `ServicoSalao` (tabela `servicos`)
- `Agendamento` (tabela `agendamentos`)
- `AgendamentoServico` (tabela `agendamento_servicos`)

Os scripts SQL e o diagrama do banco estão disponíveis na pasta `database/`.

## 🖥️ Telas do sistema

As capturas de tela da aplicação podem ser organizadas em `docs/images/`.

### Área do cliente

- Login (`/login`) e cadastro (`/cadastro`).
- Catálogo e seleção de serviços (`/servicos`).
- Escolha de data e horário (`/agendamento`).
- Meus agendamentos (`/meus-agendamentos`).
- Histórico (`/historico`).

### Área administrativa

- Relatório semanal (`/admin/relatorio`).
- Gerenciamento de serviços (`/admin/servicos` e `/admin/servicos/gerenciar`).
- Clientes / agendamentos (`/admin/clientes`).
- Calendário (`/admin/calendario`).

## 📂 Estrutura do projeto

```text
Projeto-cabeleleila/
│
├── cabeleleila-backend/                # Backend (Java 21 + Spring Boot)
│   ├── src/
│   ├── .env.example                    # Modelo de variáveis de ambiente
│   ├── .env                            # Variáveis locais (ignorado pelo Git)
│   ├── mvnw / mvnw.cmd
│   └── pom.xml
│
├── cabeleleila-frontend/               # Frontend (Next.js 16 + React 19)
│   ├── app/
│   ├── components/
│   ├── services/
│   ├── types/
│   ├── public/
│   ├── package.json
│   └── README.md
│
├── database/
│   ├── cabeleleilaDB - estrutura.sql
│   ├── cabeleleilaDB - estrutura com dados.sql
│   └── cabeleleila@localhost.png
│
├── docs/
│   ├── images/
│   └── regras-de-negocio.md
│
├── .gitignore
└── README.md
```

## ▶️ Como executar o projeto

### 1. Pré-requisitos

- **Java 21 (JDK 21)** instalado (`java -version`).
- **MySQL 8** em execução na porta `3306`.
- **Node.js (LTS)** e **npm** instalados.

### 2. Banco de dados

O backend está configurado em `cabeleleila-backend/src/main/resources/application.properties` com:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/cabeleleila?createDatabaseIfNotExist=true
```

Ou seja, o banco `cabeleleila` é criado automaticamente ao iniciar o backend (desde que o MySQL esteja ativo e o usuário informado tenha permissão). Caso prefira popular estrutura e dados iniciais manualmente, utilize os scripts em `database/`.

### 3. Como rodar o backend (`cabeleleila-backend/`)

O backend lê as credenciais do banco e do administrador inicial por variáveis de ambiente (copie `cabeleleila-backend/.env.example` para `cabeleleila-backend/.env` e preencha os valores):

- `DB_USERNAME`: usuário do MySQL
- `DB_PASSWORD`: senha do MySQL
- `ADMIN_EMAIL`: e-mail do usuário administrador criado na primeira execução (`AdminInitializer`)
- `ADMIN_PASSWORD`: senha do usuário administrador

> **Importante:** o `pom.xml` não usa biblioteca para carregar arquivos `.env` automaticamente ao rodar via terminal. Por isso, carregue as variáveis do arquivo `cabeleleila-backend/.env` no ambiente antes de executar o Maven Wrapper (ou configure-as na Run Configuration da sua IDE).

#### Windows (PowerShell)

```powershell
cd cabeleleila-backend
Get-Content .env | ForEach-Object {
    if ($_ -match '^([^#=]+)=(.*)$') {
        [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}
.\mvnw.cmd spring-boot:run
```

#### Git Bash / Linux / macOS

```bash
cd cabeleleila-backend
set -a && source .env && set +a
./mvnw spring-boot:run
```

O servidor ficará disponível em: `http://localhost:8080`

Para rodar os testes do backend (com as mesmas variáveis carregadas):

```powershell
.\mvnw.cmd test
```

### 4. Como rodar o frontend (`cabeleleila-frontend/`)

#### Instalação

```bash
cd cabeleleila-frontend
npm install
```

*(Opcional)* Crie o arquivo `.env.local` em `cabeleleila-frontend/` caso a API não esteja na porta padrão `8080`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

> Se `NEXT_PUBLIC_API_URL` não for definida, o frontend usa automaticamente `http://<hostname>:8080` no navegador.

#### Executar em desenvolvimento

```bash
npm run dev
```

*(No Windows PowerShell, se a política de execução bloquear `npm.ps1`, utilize `npm.cmd` no lugar de `npm`.)*

Acesse: [http://localhost:3000](http://localhost:3000)

#### Gerar e rodar versão de produção

```bash
npm run build
npm run start
```

#### Verificação de lint

```bash
npm run lint
```

## 🔌 Integração entre frontend e backend

- O backend aceita CORS com credenciais (`allowCredentials = true`) para as origens configuradas em `app.cors.allowed-origins` (por padrão: `http://localhost:3000`, `http://127.0.0.1:3000` e `http://54.232.189.113:3000`).
- Todas as rotas protegidas utilizam cookie de sessão emitido pelo Spring Security após o login (`/api/users/login` ou `/api/users/admin/login`).

## 📚 Documentação complementar

- [Regras de negócio](docs/regras-de-negocio.md)
- [Documentação específica do frontend](cabeleleila-frontend/README.md)
- [Script SQL (estrutura)](database/cabeleleilaDB%20-%20estrutura.sql)
- [Script SQL (estrutura com dados)](database/cabeleleilaDB%20-%20estrutura%20com%20dados.sql)
- [Diagrama do banco de dados](database/cabeleleila@localhost.png)

## 👨‍💻 Desenvolvimento

Projeto desenvolvido como parte de uma avaliação técnica, com foco em desenvolvimento web, integração entre frontend e backend, modelagem de banco de dados e implementação de regras de negócio.
