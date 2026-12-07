# Poetry Archive

> Um arquivo pessoal dedicado à preservação, organização e análise da produção literária.

O **Poetry Archive** é uma aplicação web desenvolvida para armazenar, organizar, pesquisar e acompanhar a evolução de uma produção poética. Seu propósito é funcionar como um acervo literário pessoal, reunindo poemas de diferentes períodos, eras, categorias e estilos em um único ambiente digital.

Mais do que um editor de textos, o projeto pretende ser um espaço de preservação da memória literária, permitindo acompanhar a trajetória de uma escritora, revisitar diferentes fases de sua produção e identificar padrões, mudanças e características da própria escrita.

---

# 1. Visão geral

## Objetivo principal

Desenvolver um aplicativo web que permita:

- Armazenar poemas de maneira organizada.
- Separar a produção literária por eras e períodos.
- Classificar textos por categorias e palavras-chave.
- Registrar datas de criação e modificação.
- Preservar diferentes versões de um mesmo poema.
- Pesquisar poemas por título, conteúdo ou metadados.
- Acompanhar estatísticas da produção literária.
- Visualizar a evolução da escrita ao longo do tempo.
- Manter um acervo digital acessível e seguro.

## Público-alvo

Inicialmente, o aplicativo será desenvolvido para uso pessoal, funcionando como uma biblioteca privada de produção literária.

A arquitetura poderá permitir a inclusão de outros usuários futuramente, mas a prioridade inicial é construir uma experiência individual, organizada e funcional.

## Conceito

O Poetry Archive deve transmitir a sensação de consultar um arquivo literário particular: um espaço onde cada texto possui seu próprio registro, contexto, período e história.

---

# 2. Stack tecnológica

A aplicação será desenvolvida inicialmente sem frameworks de front-end, priorizando o domínio dos fundamentos da programação e a compreensão da arquitetura.

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização, layout e responsividade |
| JavaScript | Lógica, interações e funcionalidades |
| Supabase | Serviços de back-end |
| PostgreSQL | Banco de dados relacional |
| Supabase Auth | Autenticação |
| Git | Controle de versões |
| GitHub | Repositório e documentação |
| Vercel | Possível hospedagem |

### Tecnologias complementares

**Python (futuro)**

Não será obrigatório na primeira versão. Poderá ser utilizado posteriormente para:

- Processamento de linguagem natural.
- Análise de frequência de palavras.
- Identificação de padrões linguísticos.
- Análises textuais mais avançadas.
- Geração de relatórios literários.

**Bibliotecas JavaScript (futuro)**

Poderão ser adicionadas quando houver necessidade real, especialmente para visualizações de dados e gráficos.

### Decisões técnicas

- Priorizar JavaScript puro na primeira versão.
- Evitar frameworks desnecessários no início.
- Utilizar o Supabase para persistência dos dados.
- Manter o código organizado em módulos.
- Desenvolver funcionalidades progressivamente.
- Não introduzir dependências sem compreender sua finalidade.
- Não armazenar senhas ou informações sensíveis no front-end.
- Utilizar variáveis de ambiente e políticas de segurança adequadas para o Supabase.

---

# 3. Funcionalidades

## 3.1. Dashboard

A página inicial deverá apresentar uma visão geral do acervo.

Informações possíveis:

- Quantidade total de poemas.
- Quantidade de eras cadastradas.
- Últimos poemas adicionados.
- Poemas modificados recentemente.
- Produção mensal.
- Distribuição dos poemas por era.
- Categorias mais utilizadas.
- Atalhos para criar, pesquisar e organizar textos.

O dashboard deve funcionar como a página principal de consulta e acompanhamento da produção literária.

## 3.2. Biblioteca de poemas

O módulo central da aplicação.

Cada poema deverá possuir informações próprias:

| Campo | Descrição |
|---|---|
| ID | Identificador único |
| Título | Nome do poema |
| Conteúdo | Texto integral |
| Data de criação | Data original de escrita |
| Data de modificação | Última alteração |
| Era | Período literário |
| Categoria | Classificação temática |
| Palavras-chave | Termos associados |
| Coleção | Agrupamento opcional |
| Status | Rascunho, concluído ou arquivado |
| Observações | Informações adicionais |

Funcionalidades:

- Criar poemas.
- Editar poemas.
- Excluir poemas com confirmação.
- Visualizar poemas individualmente.
- Consultar informações e metadados.
- Ordenar por data, título ou era.
- Identificar poemas sem classificação.
- Preservar o texto original quando houver revisões.

## 3.3. Sistema de eras

As eras representam diferentes fases da produção literária.

Cada era deverá possuir:

- Nome.
- Descrição.
- Data de início.
- Data de encerramento, quando aplicável.
- Cor de identificação.
- Quantidade de poemas associados.

Uma era poderá representar uma fase artística, um período cronológico ou uma mudança de estilo.

O sistema não deve limitar a quantidade de eras nem exigir que todos os poemas estejam associados a uma.

## 3.4. Categorias e palavras-chave

O aplicativo deverá oferecer dois mecanismos de classificação.

**Categorias**

Representam classificações mais amplas, como:

- Romance.
- Melancolia.
- Erotização.
- Brutalidade.
- Delicadeza.
- Narcisismo.
- Egocentrismo.
- Introspecção.

As categorias deverão ser personalizáveis.

**Palavras-chave**

Representam conceitos, imagens, assuntos e elementos específicos presentes nos poemas.

Exemplos:

- Saudade.
- Corpo.
- Ausência.
- Desejo.
- Memória.
- Solidão.
- Tempo.

Um poema poderá possuir várias categorias e palavras-chave simultaneamente.

## 3.5. Sistema de busca

A pesquisa deverá permitir localizar poemas através de:

- Título.
- Conteúdo integral.
- Trechos específicos.
- Era.
- Categoria.
- Palavra-chave.
- Período de criação.
- Status.

Também deverá ser possível combinar filtros.

Exemplo: encontrar todos os poemas da era Sagrado Profano que possuem a categoria Melancolia e foram escritos em determinado ano.

## 3.6. Estatísticas e análise da produção

Um dos módulos mais importantes do projeto.

O objetivo é transformar informações do acervo em dados que permitam acompanhar a produção literária.

**Estatísticas gerais**

- Total de poemas.
- Total de palavras.
- Média de palavras por poema.
- Média de poemas por mês.
- Quantidade de eras.
- Quantidade de categorias.
- Quantidade de textos por status.

**Estatísticas temporais**

- Produção por mês.
- Produção por ano.
- Meses mais produtivos.
- Intervalos entre publicações ou criações.
- Evolução da quantidade de poemas ao longo do tempo.

**Estatísticas temáticas**

- Categorias mais utilizadas.
- Palavras-chave mais frequentes.
- Distribuição temática por era.
- Comparação entre períodos literários.

**Visualizações**

- Gráficos de barras.
- Gráficos de linhas.
- Gráficos de distribuição.
- Calendário de produção.
- Comparativos entre eras.

As estatísticas deverão ser calculadas a partir dos dados reais do banco de dados, sem valores fictícios.

## 3.7. Linha do tempo literária

Uma representação cronológica da trajetória de escrita.

Deverá permitir:

- Visualizar poemas por data.
- Identificar mudanças entre eras.
- Consultar períodos de maior produção.
- Acompanhar a evolução do acervo.
- Navegar entre diferentes momentos da trajetória literária.

A linha do tempo deverá ter uma apresentação visual editorial, funcionando também como uma forma de revisitar a memória da escrita.

## 3.8. Histórico de versões

Funcionalidade importante para preservar a evolução dos textos.

O sistema deverá permitir futuramente:

- Registrar versões anteriores de um poema.
- Consultar alterações.
- Comparar versões.
- Recuperar versões antigas.
- Identificar a data de cada revisão.

A intenção é preservar não apenas o poema final, mas também parte de seu processo de construção.

## 3.9. Exportação e preservação

Funcionalidades planejadas para versões futuras:

- Exportar poemas individualmente.
- Exportar coleções.
- Gerar documentos PDF.
- Exportar o acervo em JSON ou CSV.
- Criar backups periódicos.

A preservação dos textos deve ser uma prioridade. O acervo não pode depender exclusivamente da disponibilidade de uma interface ou serviço externo.

---

# 4. Identidade visual

## Direção artística

A identidade visual do Poetry Archive deverá combinar quatro referências principais:

1. Arquivo literário antigo.
2. Biblioteca particular.
3. Estética Dark Academia.
4. Software editorial contemporâneo.

A proposta é criar uma aplicação que pareça um arquivo literário cuidadosamente construído, sem perder a praticidade de um aplicativo moderno.

O resultado deverá transmitir personalidade, elegância, introspecção e uma sensação de memória.

**Palavras-chave visuais:**

- Vintage.
- Editorial.
- Literário.
- Dark Academia.
- Old Money.
- Minimalismo sofisticado.
- Nostalgia.
- Biblioteca particular.
- Arquivo histórico.
- Elegância discreta.

## 4.1. Paleta de cores

A identidade deverá utilizar tons quentes, neutros e profundos.

| Cor | Hexadecimal | Aplicação |
|---|---|---|
| Creme | `#F3EFE7` | Fundo principal |
| Bege | `#E6DFD2` | Superfícies secundárias |
| Marrom escuro | `#292321` | Texto principal |
| Borgonha | `#713B46` | Destaques e elementos importantes |
| Marrom acinzentado | `#A18A78` | Detalhes e elementos secundários |

A paleta deverá manter uma aparência envelhecida e sofisticada, evitando cores excessivamente saturadas.

O borgonha será uma das cores de assinatura do projeto.

## 4.2. Tipografia

A tipografia deverá reforçar a aparência editorial.

**Títulos e elementos literários**

Preferência por fontes serifadas, com personalidade clássica.

Possíveis referências:

- Cormorant Garamond.
- Playfair Display.
- Libre Baskerville.
- EB Garamond.

**Interface e navegação**

Preferência por fontes sans-serif limpas e discretas.

Possíveis referências:

- Inter.
- Lato.
- DM Sans.

A combinação deverá criar contraste entre a literatura e a interface funcional.

Títulos de poemas poderão receber uma apresentação tipográfica mais expressiva, enquanto menus, botões e informações técnicas deverão priorizar a legibilidade.

## 4.3. Elementos visuais

A interface poderá incorporar:

- Linhas divisórias finas.
- Bordas discretas.
- Texturas sutis de papel.
- Superfícies em tons de papel envelhecido.
- Detalhes inspirados em livros antigos.
- Pequenos ornamentos editoriais.
- Ícones minimalistas.
- Espaçamento generoso.
- Numeração de registros.
- Etiquetas de classificação.
- Cabeçalhos inspirados em publicações literárias.

Esses elementos deverão ser utilizados com equilíbrio.

A proposta não é transformar a interface em uma reprodução de um livro antigo, mas utilizar referências históricas em uma aplicação contemporânea.

## 4.4. Layout e composição

O layout deverá priorizar uma experiência organizada e confortável.

Possível estrutura:

**Barra lateral**

- Dashboard.
- Biblioteca.
- Eras.
- Categorias.
- Coleções.
- Estatísticas.
- Linha do tempo.
- Configurações.

**Área principal**

Conteúdo da página selecionada, com títulos, informações e ferramentas de navegação.

**Cabeçalho**

- Identificação do módulo.
- Busca global.
- Botão de criação de poema.
- Informações do usuário.

A navegação deverá ser intuitiva, com hierarquia visual clara.

## 4.5. Experiência de leitura

A leitura dos poemas deverá receber atenção especial.

A página individual de um poema poderá apresentar:

- Título em fonte serifada.
- Conteúdo com espaçamento confortável.
- Metadados discretos.
- Data de criação.
- Era associada.
- Categorias e palavras-chave.
- Navegação para poemas anteriores e posteriores.

O texto deverá ser o protagonista da página.

Evitar elementos que disputem atenção com o conteúdo literário.

## 4.6. Editor de poemas

O editor deverá ser visualmente simples, confortável e livre de distrações.

Características desejadas:

- Área ampla para escrita.
- Campo de título.
- Contador de palavras.
- Informações de classificação.
- Salvamento controlado.
- Indicação de alterações não salvas.
- Interface limpa.
- Boa legibilidade.

O editor deverá preservar quebras de linha, parágrafos e formatação básica dos poemas.

## 4.7. Referências estéticas

A identidade visual deverá reunir referências de:

- Bibliotecas antigas e arquivos históricos.
- Revistas literárias e publicações editoriais.
- Livros de capa dura.
- Papel de tonalidade creme.
- Escritórios antigos com madeira escura.
- Estética Dark Academia.
- Interfaces de softwares de escrita modernos.
- Design editorial minimalista.

**Importante:** todas essas referências deverão coexistir. Não escolher apenas uma e abandonar as demais.

O objetivo é encontrar um equilíbrio entre nostalgia e modernidade.

## 4.8. Responsividade

A aplicação deverá funcionar em:

- Computadores.
- Notebooks.
- Tablets.
- Smartphones.

A versão desktop será a prioridade inicial, mas a arquitetura visual deverá permitir adaptação para telas menores.

A responsividade não deverá ser tratada como um simples redimensionamento. A navegação e os componentes precisarão ser reorganizados conforme o dispositivo.

---

# 5. Arquitetura e organização dos dados

O Supabase será responsável pela persistência e gerenciamento dos dados.

## Estrutura inicial sugerida

### Tabela: poems

Armazena os poemas.

- id
- title
- content
- created_at
- updated_at
- original_date
- status
- era_id
- collection_id
- user_id

### Tabela: eras

Armazena as eras literárias.

- id
- name
- description
- start_date
- end_date
- color
- user_id

### Tabela: categories

Armazena categorias.

- id
- name
- description
- user_id

### Tabela: tags

Armazena palavras-chave.

- id
- name
- user_id

### Tabela: poem_categories

Relacionamento entre poemas e categorias.

- poem_id
- category_id

### Tabela: poem_tags

Relacionamento entre poemas e palavras-chave.

- poem_id
- tag_id

### Tabela: collections

Armazena coleções de poemas.

- id
- name
- description
- user_id

### Tabela futura: poem_versions

Armazena versões anteriores dos poemas.

- id
- poem_id
- title
- content
- version_date

## Considerações sobre o banco de dados

- Utilizar identificadores únicos.
- Definir relacionamentos e chaves estrangeiras.
- Evitar duplicação desnecessária de informações.
- Criar índices para campos frequentemente pesquisados.
- Implementar políticas RLS no Supabase.
- Garantir que cada usuário tenha acesso somente aos próprios dados.
- Utilizar operações seguras de exclusão e atualização.
- Preservar datas originais independentemente de revisões posteriores.

A estrutura poderá ser ajustada conforme a implementação e as necessidades reais do projeto.

---

# 6. Organização dos arquivos

Estrutura inicial sugerida:

```text
poetry-archive/
│
├── index.html
├── README.md
├── .gitignore
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── global.css
│   ├── layout.css
│   ├── components.css
│   └── responsive.css
│
├── js/
│   ├── main.js
│   ├── config/
│   │   └── supabase.js
│   ├── services/
│   │   ├── poems.js
│   │   ├── eras.js
│   │   └── statistics.js
│   ├── modules/
│   │   ├── dashboard.js
│   │   ├── library.js
│   │   ├── editor.js
│   │   ├── search.js
│   │   └── timeline.js
│   └── utils/
│       ├── date.js
│       └── text.js
│
└── docs/
    ├── architecture.md
    └── database.md
```

Essa estrutura é uma proposta inicial. Poderá ser modificada durante o desenvolvimento, desde que a organização e a separação de responsabilidades sejam preservadas.

---

# 7. Etapas de desenvolvimento

O projeto deverá ser construído progressivamente.

## Fase 1 — Planejamento e estrutura

- Definir a estrutura do projeto.
- Criar o repositório GitHub.
- Organizar os arquivos.
- Definir variáveis CSS.
- Desenvolver a estrutura visual principal.
- Criar a navegação.

## Fase 2 — Interface da biblioteca

- Criar a página de biblioteca.
- Desenvolver a visualização individual.
- Criar o editor de poemas.
- Implementar cadastro, edição e exclusão.
- Criar componentes reutilizáveis.

## Fase 3 — Organização literária

- Implementar eras.
- Implementar categorias.
- Implementar palavras-chave.
- Implementar coleções.
- Criar filtros.

## Fase 4 — Banco de dados

- Configurar o Supabase.
- Criar tabelas e relacionamentos.
- Implementar autenticação, se necessária.
- Integrar as operações CRUD.
- Configurar segurança e RLS.
- Testar persistência dos dados.

## Fase 5 — Pesquisa

- Criar busca global.
- Implementar pesquisa por título e conteúdo.
- Criar filtros combinados.
- Implementar ordenação.

## Fase 6 — Estatísticas

- Criar indicadores gerais.
- Desenvolver gráficos.
- Implementar estatísticas temporais.
- Desenvolver análises por era e categoria.
- Criar visualizações da produção.

## Fase 7 — Linha do tempo e histórico

- Implementar linha do tempo.
- Criar histórico de versões.
- Permitir comparação de textos.
- Desenvolver recursos de recuperação.

## Fase 8 — Finalização

- Testar funcionalidades.
- Corrigir erros.
- Revisar responsividade.
- Melhorar acessibilidade.
- Documentar o projeto.
- Publicar a aplicação.

---

# 8. Diretrizes de desenvolvimento

O Poetry Archive é também um projeto de aprendizado e desenvolvimento técnico.

Por isso, algumas diretrizes deverão ser respeitadas durante sua construção.

1. Priorizar compreensão em vez de velocidade.
2. Desenvolver uma funcionalidade por vez.
3. Explicar conceitos novos antes de aplicá-los.
4. Evitar códigos desnecessariamente complexos.
5. Manter nomes de variáveis e funções compreensíveis.
6. Comentar trechos quando isso realmente ajudar na compreensão.
7. Testar funcionalidades antes de avançar.
8. Registrar alterações importantes no Git.
9. Manter o README atualizado.
10. Evitar instalar bibliotecas sem necessidade.
11. Não implementar funcionalidades futuras antes de concluir a estrutura principal.
12. Preservar a identidade visual definida neste documento.

## Orientações para ferramentas de IA

Qualquer ferramenta de IA utilizada no desenvolvimento deverá considerar este README como documento de referência do projeto.

Antes de sugerir ou implementar alterações:

- Consultar a stack tecnológica definida.
- Respeitar a identidade visual.
- Considerar a arquitetura existente.
- Evitar substituir tecnologias sem justificativa.
- Não recriar funcionalidades que já estejam implementadas.
- Explicar alterações estruturais.
- Não inventar informações ou dados de produção.
- Não modificar arquivos fora do escopo solicitado sem necessidade.
- Priorizar soluções compatíveis com o nível técnico atual do projeto.

As ferramentas poderão sugerir melhorias, mas alterações importantes de arquitetura deverão ser justificadas antes da implementação.

---

# 9. Funcionalidades futuras

Depois da primeira versão funcional, poderão ser consideradas:

- Análise textual com Python.
- Identificação de palavras recorrentes.
- Comparação linguística entre eras.
- Análise de extensão dos poemas.
- Identificação de mudanças no vocabulário.
- Relatórios personalizados.
- Exportação de acervos completos.
- Backup automatizado.
- Temas visuais alternativos.
- Modo de leitura.
- Sistema de favoritos.
- Histórico detalhado de alterações.

Essas funcionalidades não fazem parte da primeira versão obrigatória.

---

# 10. Critérios de sucesso

O Poetry Archive será considerado funcional em sua primeira versão quando for possível:

- Cadastrar poemas.
- Editar e excluir poemas.
- Visualizar o acervo.
- Organizar poemas por eras.
- Criar categorias e palavras-chave.
- Pesquisar textos.
- Filtrar e ordenar resultados.
- Armazenar informações no Supabase.
- Consultar estatísticas básicas.
- Utilizar a aplicação em diferentes tamanhos de tela.

O sucesso do projeto não será medido pela quantidade de tecnologias utilizadas, mas pela qualidade da aplicação, organização do código, segurança dos dados e utilidade real para seu propósito.

---

# 11. Visão final

O Poetry Archive pretende ser um espaço onde a produção literária possa existir para além dos documentos dispersos e das pastas pessoais.

Cada poema representa um registro de determinado momento, pensamento, experiência ou fase artística.

Ao reunir esses registros em um único sistema, o aplicativo permitirá observar não apenas o que foi escrito, mas também como a escrita se transformou ao longo do tempo.

**Poetry Archive: a memória de uma escrita, organizada em um só lugar.**
