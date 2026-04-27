<div align="center">

# 💻 Control TI

</div>

---

## Descrição do Projeto

**Control TI** é um sistema web para gestão de estoque de equipamentos de TI. O projeto permite controlar equipamentos, usuários, movimentações de entrada e saída, status dos itens e informações patrimoniais em um painel organizado e responsivo.

A aplicação é dividida em **front-end**, **back-end** e **banco de dados**, utilizando uma API própria para autenticação, controle de permissões e gerenciamento dos dados do estoque.

## Objetivo

O objetivo deste projeto é oferecer uma plataforma simples e funcional para acompanhar o inventário de TI de uma organização, substituindo controles manuais por uma solução centralizada. Com ela, a equipe consegue registrar equipamentos, acompanhar movimentações, visualizar indicadores no dashboard e manter maior rastreabilidade sobre os ativos.

## 🛠️ Tecnologias Utilizadas

<p>
  <img src="https://img.shields.io/badge/NEXT.JS-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/REACT-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TYPESCRIPT-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TAILWINDCSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/NODE.JS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/EXPRESS-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/PRISMA-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/POSTGRESQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/DOCKER-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

- **Next.js:** Estrutura do front-end e rotas da aplicação.
- **React:** Construção das interfaces e componentes.
- **TypeScript:** Tipagem e organização do código no front-end.
- **Tailwind CSS:** Estilização e layout responsivo.
- **Node.js + Express:** Criação da API REST.
- **Prisma:** ORM para integração com o banco de dados.
- **PostgreSQL:** Banco de dados relacional.
- **JWT + bcrypt:** Autenticação, autorização e segurança de senhas.
- **Docker:** Execução do front-end, back-end e banco em containers.

## 📦 Funcionalidades

- **Login de Usuários:** Autenticação com token JWT.
- **Controle de Acesso:** Perfis de administrador e usuário comum.
- **Dashboard:** Exibe resumo do estoque, itens disponíveis, em uso, em manutenção e descartados.
- **Cadastro de Equipamentos:** Registra nome, categoria, marca, modelo, serial, patrimônio, quantidade, localização e status.
- **Listagem de Equipamentos:** Mostra os ativos cadastrados em tabela organizada.
- **Detalhes do Equipamento:** Exibe ficha completa e histórico de movimentações do item.
- **Edição e Exclusão:** Permite atualizar ou remover equipamentos cadastrados.
- **Movimentações de Estoque:** Registra entradas, saídas, devoluções, manutenções e baixas.
- **Histórico de Movimentações:** Lista movimentações com equipamento, usuário, quantidade, observação e data.
- **Gerenciamento de Usuários:** Administradores podem criar, listar e excluir usuários.

## 📁 Estrutura do Projeto

```bash
Control TI/
├── controlti-backend/
│   ├── prisma/
│   └── src/
├── controlti-frontend/
│   ├── app/
│   ├── public/
│   └── src/
└── docker-compose.yml
```

## 🚀 Instruções de Execução

### Rodando com Docker

1. Clone este repositório:

```bash
git clone <url-do-repositorio>
```

2. Navegue até o diretório do projeto:

```bash
cd "Control TI"
```

3. Suba os containers:

```bash
docker compose up --build
```

4. Acesse a aplicação:

```bash
http://localhost:3000
```

A API ficará disponível em:

```bash
http://localhost:3333
```

### Rodando Localmente

1. Inicie o banco de dados PostgreSQL:

```bash
docker compose up -d postgres
```

2. Configure o arquivo `.env` dentro de `controlti-backend`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/controlti"
JWT_SECRET="segredo123"
PORT=3333
```

3. Instale as dependências e rode o back-end:

```bash
cd controlti-backend
npm install
npx prisma migrate dev
npm run dev
```

4. Configure o arquivo `.env.local` dentro de `controlti-frontend`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3333
```

5. Instale as dependências e rode o front-end:

```bash
cd ../controlti-frontend
npm install
npm run dev
```

6. Abra o projeto no navegador:

```bash
http://localhost:3000
```

## 🔐 Primeiro Acesso

Ao iniciar o projeto, o back-end cria automaticamente um usuário administrador padrão, caso ele ainda não exista.

```text
Email: admin@controlti.com
Senha: Admin@123
```

Esses dados podem ser alterados no Docker Compose usando as variáveis `DEFAULT_ADMIN_NAME`, `DEFAULT_ADMIN_EMAIL` e `DEFAULT_ADMIN_PASSWORD`.

## 🌐 Rotas Principais da API

- **POST `/auth/login`:** Realiza o login do usuário.
- **POST `/auth/register`:** Cadastra novos usuários com permissão de administrador.
- **GET `/dashboard/summary`:** Retorna os indicadores principais do dashboard.
- **GET `/equipments`:** Lista todos os equipamentos.
- **POST `/equipments`:** Cadastra um novo equipamento.
- **PUT `/equipments/:id`:** Atualiza um equipamento existente.
- **DELETE `/equipments/:id`:** Remove um equipamento.
- **GET `/movements`:** Lista todas as movimentações.
- **POST `/movements`:** Registra uma nova movimentação.
- **GET `/users`:** Lista os usuários cadastrados.
- **DELETE `/users/:id`:** Remove um usuário.

## 🌎 Links Importantes

- **Front-end local:** http://localhost:3000
- **API local:** http://localhost:3333
- **Banco PostgreSQL:** localhost:5432
- **Repositório GitHub:** adicione o link do repositório quando publicar.

## 👥 Créditos

Este projeto foi desenvolvido por:

- **Ana Carolina Pires Duarte**

Projeto desenvolvido para fins acadêmicos e prática de desenvolvimento full stack.
