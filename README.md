# Trilha de Vagas

Um painel simples para organizar candidaturas e acompanhar processos seletivos em um só lugar.

## Funcionalidades

- Cadastro e edição de vagas com cargo, empresa, status, data, link e anotações.
- Busca por cargo, empresa ou conteúdo das anotações.
- Filtros por etapa do processo seletivo.
- Resumo de vagas salvas, processos ativos, entrevistas e ofertas.
- Salvamento automático no navegador, sem conta ou servidor.
- Layout responsivo e formulário acessível por teclado.

## Tecnologias

React, Vite, JavaScript e `localStorage`.

## Executar localmente

```bash
npm install
npm run dev
```

Para validar o projeto:

```bash
npm test
npm run lint
npm run build
```

## Privacidade dos dados

As informações são armazenadas no `localStorage` do navegador e não são enviadas a um servidor. Elas ficam disponíveis apenas no mesmo navegador e dispositivo. Limpar os dados do navegador pode removê-las.
