# Cabeleleila — documentação do frontend

Esta pasta contém o **frontend** do sistema Cabeleleila. O projeto apresenta as páginas de acesso, cadastro, serviços, agendamentos e administração de um salão. Os dados e a autenticação são obtidos pela API do backend em `../cabeleleila-backend`.

> **Escopo desta documentação:** descreve os detalhes técnicos do frontend em Next.js. Para a visão geral do projeto, estrutura completa e instruções de execução do backend e banco de dados, consulte o [README principal](../README.md).

## Ferramentas e tecnologias identificadas

- **IDE/editor:** não é possível descobrir pelo código qual editor foi usado. O projeto pode ser aberto no editor de preferência (por exemplo, VS Code).
- **Next.js 16** com App Router e **React 19** para a aplicação web.
- **TypeScript** para tipagem.
- **Tailwind CSS 4** para estilos.
- **Lucide React** para ícones; componentes locais em `components/ui` e componentes Base UI/shadcn.
- **Node.js e npm** para instalar dependências e executar os scripts do `package.json`.
- **Git** para controle de versão (o repositório contém `.git`).

As versões exatas das dependências estão em `package.json` e `package-lock.json`.

## Estrutura principal

| Caminho | Responsabilidade |
| --- | --- |
| `app/page.tsx` | Página inicial |
| `app/(auth)/login` | Login |
| `app/(auth)/cadastro` | Cadastro de usuário |
| `app/(cliente)` | Serviços, agendamento, meus agendamentos e histórico |
| `app/admin` | Área administrativa: serviços, clientes, calendário e relatório |
| `components/` | Componentes compartilhados e de interface |
| `services/` | Comunicação com a API e operações de autenticação/agendamento |
| `types/` | Tipos TypeScript usados pelo frontend |
| `public/` | Imagens, logo e outros arquivos estáticos |

## Telas implementadas

| Tela | Rota | Observação |
| --- | --- | --- |
| Entrada do sistema | `/` | Redireciona para `/login` |
| Login | `/login` | Envia credenciais para a API |
| Cadastro | `/cadastro` | Cria usuário pela API |
| Serviços (cliente) | `/servicos` | Carrega serviços da API |
| Agendamento | `/agendamento` | Consulta disponibilidade e envia agendamentos à API |
| Meus agendamentos | `/meus-agendamentos` | Requer API e sessão |
| Histórico | `/historico` | Requer API e sessão |
| Administração | `/admin` | Redireciona para `/admin/relatorio` |
| Serviços (admin) | `/admin/servicos` | Lista serviços da API |
| Novo/editar serviço | `/admin/servicos/gerenciar` | Formulário integrado à API |
| Clientes | `/admin/clientes` | Usa dados de agendamentos da API |
| Relatório | `/admin/relatorio` | Usa dados de agendamentos da API |
| Calendário (admin) | `/admin/calendario` | A página informa que aguarda os endpoints de agendamento |

### Imagens das telas

O repositório contém recursos de marca (`public/logo-cabeleleila-leila.svg` e `public/cabeleleila-imagem2.png`), mas não contém capturas de tela das páginas. Para inserir evidências reais, execute o frontend e capture as rotas da tabela acima. Salve os arquivos PNG em `docs/screenshots/` e adicione aqui, por exemplo:

```md
![Tela de login](docs/screenshots/login.png)
```

## Requisitos

- Node.js instalado (recomenda-se uma versão LTS compatível com Next.js 16).
- npm, instalado junto com Node.js.
- Para testar login, cadastro, agendamentos e administração com dados reais: backend Cabeleleila em execução e acessível pelo navegador.

## Rodar o frontend

No terminal, entre na pasta `cabeleleila-frontend`:

```bash
cd cabeleleila-frontend
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). A rota inicial redireciona para a tela de login (`/login`). O servidor de desenvolvimento é encerrado com `Ctrl+C`.

Para gerar e iniciar uma versão de produção local:

```bash
npm run build
npm run start
```

Os scripts `lint` também estão disponíveis via `npm run lint`.

## Rodar/conectar o backend

O backend está na pasta `../cabeleleila-backend` deste mesmo repositório. Siga as instruções do [README principal](../README.md) para iniciar o servidor Java/Spring Boot na porta `8080`.

O frontend procura a API nesta URL:

- Por padrão, `http://localhost:8080`.
- Para personalizar, defina `NEXT_PUBLIC_API_URL` com a origem da API, sem barra final. Exemplo: `http://localhost:8080`.

Crie `cabeleleila-frontend/.env.local` (não envie segredos para o Git):

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Reinicie `npm run dev` depois de alterar a variável. O backend precisa aceitar chamadas do endereço do frontend (normalmente `http://localhost:3000`) e credenciais/cookies, pois as requisições de sessão usam `credentials: "include"`. Se frontend e backend estiverem em origens diferentes, a configuração de CORS do backend precisa permitir a origem do frontend e credenciais.

### Endpoints que o frontend espera

Os caminhos e métodos abaixo foram identificados nas chamadas do frontend; confirme-os com a documentação/implementação do backend:

| Uso | Método e caminho |
| --- | --- |
| Cadastro | `POST /api/users/cadastro` |
| Login de usuário | `POST /api/users/login` |
| Login administrativo | `POST /api/users/admin/login` |
| Encerrar sessão | `POST /api/users/logout` |
| Consultar serviços | `GET /api/servicos` |
| Criar serviço | `POST /api/servicos` |
| Consultar/editar/remover serviço | `GET`, `PUT`, `DELETE /api/servicos/{id}` |
| Meus agendamentos | `GET /api/agendamentos/meus` |
| Histórico | `GET /api/agendamentos/historico` |
| Resumo de agendamentos | `GET /api/agendamentos/resumo` |
| Disponibilidade | `GET /api/agendamentos/disponibilidade` |
| Agendamentos administrativos | `GET /api/admin/agendamentos` |
| Atualizar status de agendamento | `POST /api/admin/agendamentos/{id}/status` |

As chamadas de agendamento também incluem operações de criação e reagendamento em `/api/agendamentos` e rotas relacionadas. Consulte `app/(cliente)/agendamento/page.tsx` para os detalhes de parâmetros e payloads.

## Problemas comuns

- **Erro de conexão:** confirme que o backend está rodando e que `NEXT_PUBLIC_API_URL` aponta para a origem correta; reinicie o frontend após editar `.env.local`.
- **Erro de CORS ou sessão não persistente:** confira no backend a origem `http://localhost:3000`, o suporte a credenciais e os atributos de cookie para o ambiente local.
- **Página abre, mas não lista dados:** a aplicação web pode abrir sem backend, mas telas que buscam dados precisam da API disponível e dos endpoints correspondentes.
- **Porta ocupada:** encerre o processo que está usando a porta ou inicie o Next.js na porta disponível, por exemplo `npm run dev -- --port 3001`; ajuste a origem permitida no backend se necessário.

## Próximas informações para completar a documentação

Para documentar a execução real do backend, acrescente o link/localização do repositório, linguagem e versão do runtime, arquivo de configuração de ambiente (sem valores secretos), banco utilizado, comando de instalação/inicialização, migrations e dados de teste. Para completar a seção visual, acrescente capturas reais das telas em `docs/screenshots/`.
