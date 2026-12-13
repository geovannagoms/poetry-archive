# Poetry Archive

Um arquivo pessoal dedicado à preservação, organização e análise da produção literária.

O **Poetry Archive** é uma aplicação web desenvolvida para armazenar, organizar e acompanhar a evolução de uma produção poética. O projeto combina uma interface editorial inspirada em arquivos literários com recursos de gerenciamento de conteúdo e análise de dados.

## Sobre o projeto

A proposta é construir um espaço digital para preservar poemas e organizar a escrita ao longo do tempo, permitindo classificá-los por eras, categorias e coleções.

O sistema também possui histórico de versões, mecanismos de busca e estatísticas sobre a produção literária.

## Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript (ES Modules)
- Vite

### Back-end e banco de dados

- Nhost
- PostgreSQL
- Hasura GraphQL
- Nhost Authentication

### Ferramentas

- Git
- GitHub
- Visual Studio Code

## Funcionalidades implementadas

- Cadastro de usuários, login e logout.
- Confirmação de e-mail.
- Criação, edição, leitura e exclusão de poemas.
- Organização de poemas por eras.
- Gerenciamento de categorias e coleções.
- Associação de poemas às classificações disponíveis.
- Busca e filtros na biblioteca.
- Contagem de palavras.
- Navegação entre poemas.
- Histórico de versões anteriores.
- Estatísticas e gráficos sobre a produção literária.
- Interface responsiva.

## Estrutura do projeto

```text
poetry-archive/
│
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
│
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── global.css
│   ├── layout.css
│   ├── components.css
│   └── responsive.css
│
├── docs/
│
├── js/
│   ├── config/
│   │   └── nhost.js
│   │
│   ├── modules/
│   │   ├── classification.js
│   │   ├── editor.js
│   │   ├── eras.js
│   │   ├── library.js
│   │   ├── reader.js
│   │   └── statistics.js
│   │
│   ├── services/
│   │   ├── auth.js
│   │   ├── classification.js
│   │   ├── eras.js
│   │   ├── graphql.js
│   │   ├── poems.js
│   │   └── poemVersions.js
│   │
│   ├── utils/
│   │   ├── date.js
│   │   └── dom.js
│   │
│   └── main.js
│
├── index.html
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Banco de dados

O projeto utiliza PostgreSQL por meio do Nhost, com operações realizadas pela API GraphQL do Hasura.

As principais tabelas são:

| Tabela            | Responsabilidade                      |
| ----------------- | ------------------------------------- |
| `poems`           | Armazenamento dos poemas              |
| `eras`            | Organização por períodos de escrita   |
| `categories`      | Classificação temática                |
| `tags`            | Palavras-chave                        |
| `collections`     | Agrupamento de poemas                 |
| `poem_categories` | Relação entre poemas e categorias     |
| `poem_tags`       | Relação entre poemas e palavras-chave |
| `poem_versions`   | Histórico de versões                  |

As permissões do Hasura restringem o acesso aos registros de acordo com o usuário autenticado.

O histórico de versões armazena snapshots dos poemas, preservando informações anteriores às alterações.

## Configuração local

### 1. Clonar o repositório

```bash
git clone https://github.com/geovannagoms/poetry-archive.git
```

### 2. Entrar na pasta

```bash
cd poetry-archive
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_NHOST_SUBDOMAIN=seu_subdominio
VITE_NHOST_REGION=sua_regiao
```

Substitua os valores pelos dados do seu projeto Nhost.

### 5. Executar a aplicação

```bash
npm run dev
```

O Vite disponibilizará o endereço local no terminal, normalmente:

```text
http://localhost:5173
```

**Importante:** para utilizar a aplicação, é necessário configurar um projeto Nhost, as tabelas do banco de dados, as permissões do Hasura e a autenticação.

## Scripts disponíveis

| Comando           | Descrição                              |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento   |
| `npm run build`   | Gera a versão de produção              |
| `npm run preview` | Executa uma prévia da versão compilada |

## Identidade visual

A interface segue uma direção editorial inspirada em arquivos literários e bibliotecas particulares.

Características visuais:

- Paleta em tons de creme, bege, marrom e bordô.
- Tipografia Cormorant Garamond para títulos.
- Tipografia Inter para elementos de interface.
- Organização visual baseada em uma biblioteca digital.
- Interface responsiva para diferentes tamanhos de tela.

## Estado do desenvolvimento

O projeto está em desenvolvimento contínuo.

As funcionalidades principais de gerenciamento, organização, autenticação, busca, estatísticas e histórico de versões já foram implementadas e testadas.

Algumas áreas da interface, como Dashboard, Linha do tempo e Configurações, ainda possuem estruturas iniciais e não representam funcionalidades concluídas.

A compilação de produção foi verificada com sucesso utilizando `npm run build`.

## Próximos passos

- Revisão geral de acessibilidade.
- Testes adicionais de funcionalidades e fluxos de autenticação.
- Melhorias na experiência responsiva.
- Revisão e organização da documentação.
- Preparação para implantação.

## Autoria

Desenvolvido por **Geovanna Soares Gomes**.

GitHub: [@geovannagoms](https://github.com/geovannagoms)

Repositório: [poetry-archive](https://github.com/geovannagoms/poetry-archive)
