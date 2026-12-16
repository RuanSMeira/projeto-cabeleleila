# Regras de negócio — Cabeleleila Leila

Este documento descreve as principais regras de funcionamento do sistema Cabeleleila Leila, considerando as permissões dos clientes e do administrador, o gerenciamento dos serviços e o processo de agendamento implementados no backend (`cabeleleila-backend/`) e consumidos pelo frontend (`cabeleleila-frontend/`).

## 1. Perfis de acesso

O sistema possui dois perfis (`Role`):

### 1.1 Cliente (`USER`)

O cliente pode:

- Criar uma conta pelo cadastro público (`/api/users/cadastro`).
- Realizar login (`/api/users/login`).
- Consultar serviços disponíveis (`/api/servicos`).
- Selecionar um ou mais serviços para um atendimento.
- Consultar horários ocupados/disponíveis por data (`/api/agendamentos/disponibilidade`).
- Simular o resumo de preço e duração (`/api/agendamentos/resumo`).
- Confirmar agendamentos (`/api/agendamentos`).
- Consultar seus próximos atendimentos (`/api/agendamentos/meus`).
- Consultar seu histórico de atendimentos concluídos (`/api/agendamentos/historico`).
- Alterar data e horário de seus próprios agendamentos dentro do prazo permitido.

O cliente não possui acesso às funcionalidades administrativas (`/api/admin/**`, `/api/users` e cadastro/edição/exclusão de serviços).

### 1.2 Administrador (`ADMIN`)

O administrador possui acesso exclusivo ao painel administrativo.

A conta administrativa inicial é provisionada automaticamente na subida do backend pelo `AdminInitializer` (com base nas variáveis `ADMIN_EMAIL` e `ADMIN_PASSWORD`), caso não exista nenhum usuário `ADMIN` no banco — não sendo criada pelo cadastro público.

O administrador pode:

- Realizar login administrativo (`/api/users/admin/login`).
- Consultar todos os agendamentos dos clientes (`/api/admin/agendamentos`).
- Alterar datas e horários dos agendamentos sem a restrição de 48 horas.
- Atualizar o status dos atendimentos (`PATCH /api/admin/agendamentos/{id}/status`).
- Gerenciar os serviços oferecidos (criar, editar e excluir em `/api/servicos`).
- Consultar a lista de usuários cadastrados (`/api/users`) e os indicadores do relatório semanal no painel administrativo.

## 2. Cadastro e autenticação

- O cadastro público cria exclusivamente usuários com perfil `USER`.
- A autenticação utiliza sessão HTTP gerenciada pelo Spring Security (`SessionCreationPolicy.IF_REQUIRED`) e senha criptografada com `BCryptPasswordEncoder`.
- O cliente precisa estar autenticado para criar, listar ou alterar agendamentos.
- O acesso administrativo possui endpoint de login separado (`/api/users/admin/login`) e validação de `ROLE_ADMIN` no backend (`SecurityConfig`), não apenas na interface.

## 3. Gerenciamento de serviços

O administrador é responsável pelo gerenciamento dos serviços oferecidos pelo salão (`ServicoSalao`).

Cada serviço possui:

- **Nome** (obrigatório e não vazio).
- **Descrição** (opcional).
- **Preço** (obrigatório e não negativo, precisão `10,2`).
- **Duração** (obrigatória e maior que zero, em minutos).

O administrador pode cadastrar novos serviços, atualizar informações de serviços existentes e excluí-los.

## 4. Processo de agendamento

O agendamento é realizado em etapas:

1. O cliente acessa o catálogo de serviços.
2. Seleciona um ou mais serviços.
3. Avança para a seleção de data e horário.
4. Consulta a disponibilidade da data escolhida.
5. Seleciona o horário desejado.
6. Confirma o atendimento.

### 4.1 Seleção de serviços

- É obrigatório selecionar pelo menos um serviço.
- Não é permitido enviar serviços repetidos na mesma solicitação.
- Todos os serviços selecionados devem existir no banco de dados.
- Cada serviço associado ao agendamento gera seu próprio registro em `AgendamentoServico`, preservando `precoContratado` e `duracaoContratada` no momento da contratação.

### 4.2 Cálculo de preço e duração

- O valor total do atendimento (`precoTotal`) é calculado pela soma dos preços dos serviços selecionados.
- A duração total (`duracaoTotal`, em minutos) é calculada pela soma das durações dos serviços.
- O horário final do atendimento é obtido somando `duracaoTotal` ao horário inicial (`hora`).

### 4.3 Horário de funcionamento e disponibilidade

Antes de registrar ou remarcar um agendamento, o backend valida:

- **Passado:** não é permitido agendar para data/hora anterior ao momento atual.
- **Dias de funcionamento:** o salão não atende aos domingos (`DayOfWeek.SUNDAY`).
- **Faixa de horário:** o atendimento deve iniciar a partir das `09:00` e terminar até as `18:00` (considerando `hora + duracaoTotal`).
- **Conflito de agenda:** não é permitido sobrepor períodos ocupados por outros agendamentos ativos. Apenas agendamentos com status `PENDENTE` ou `CONFIRMADO` bloqueiam horários; atendimentos `CANCELADO` (e `CONCLUIDO`) não bloqueiam a agenda.
- O método de criação e alteração é sincronizado (`synchronized`) para evitar condição de corrida em reservas simultâneas.

## 5. Alteração de agendamentos

- Agendamentos com status `CANCELADO` ou `CONCLUIDO` não podem mais ser alterados.
- Toda alteração passa novamente pelas validações de data no passado, horário de funcionamento (`09:00`–`18:00`, sem domingos) e disponibilidade sem conflitos (ignorando o próprio agendamento).

### 5.1 Alteração pelo cliente

- O cliente só pode alterar agendamentos que pertençam a ele próprio.
- A alteração pelo cliente exige pelo menos **48 horas de antecedência** em relação à data e hora atuais do agendamento.

### 5.2 Alteração pelo administrador

- Quando faltam menos de 48 horas para o atendimento, a alteração deve ser realizada pelo administrador, que não sofre a trava de 48 horas.

## 6. Status dos atendimentos

O agendamento possui um status geral (`StatusAgendamento`) que inicia como `PENDENTE`:

- `PENDENTE`
- `CONFIRMADO`
- `CANCELADO`
- `CONCLUIDO`

Regra de conclusão: um atendimento só pode ter seu status alterado para `CONCLUIDO` após o horário previsto de término (`data + hora + duracaoTotal` não pode estar no futuro).

## 7. Status individual dos serviços

Cada item de `AgendamentoServico` possui um status próprio (`StatusServico`), iniciando como `PENDENTE`:

- `PENDENTE`
- `CONCLUIDO`
- `CANCELADO`

Essa separação permite acompanhar individualmente cada procedimento dentro de um mesmo atendimento.

## 8. Consulta de agendamentos e histórico

- **Meus agendamentos (`/api/agendamentos/meus`):** retorna os agendamentos do cliente com status `PENDENTE` ou `CONFIRMADO`.
- **Histórico (`/api/agendamentos/historico`):** retorna os agendamentos do cliente com status `CONCLUIDO`.
- **Administração (`/api/admin/agendamentos`):** retorna todos os agendamentos ordenados por data e hora, com dados do cliente, serviços e status.

## 9. Relatório semanal

O painel administrativo (`/admin/relatorio`) exibe os indicadores do salão calculados com base nos agendamentos retornados pela API para a semana selecionada, incluindo:

- Quantidade de agendamentos no período.
- Quantidade de serviços realizados.
- Serviço mais utilizado.
- Faturamento semanal.
- Distribuição dos agendamentos ao longo da semana.

## 10. Validações gerais

Todas as regras de negócio, permissões por perfil (`USER` / `ADMIN`), existência de registros, janelas de horário e consistência dos relacionamentos são validadas diretamente no backend, independentemente das validações de interface do frontend.
