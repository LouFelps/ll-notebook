# Lina's Notebook

Um aplicativo móvel simples em React Native (Expo) para controle pessoal — registra gastos, livros lidos e um diário de anotações.

## Principais funcionalidades

- Carteira: registrar e listar gastos.
- Livros: cadastrar livros, autor, nota e data de leitura.
- Diário: salvar notas/entradas com título, texto, data e cor.
- Banco de dados local: persistência via SQLite (expo-sqlite).

## Stack

- React Native + Expo
- TypeScript
- Navegação: React Navigation (Bottom Tabs)
- Banco local: `expo-sqlite`

## Estrutura do projeto (resumo)

- `App.tsx` — entrada do app; inicializa a base de dados e configura a navegação por abas.
- `src/screens/` — telas: `TelaGastos`, `TelaLivros`, `TelaDiario`.
- `src/database/` — helpers e inicialização do SQLite (`setupDb.ts`, `databaseGastos.ts`, `databaseLivros.ts`, `databaseDiario.ts`, `databaseSaldo.ts`).
- `src/styles/` — estilos compartilhados.
- `src/types/` — definições TypeScript para modelos (Gasto, Livro, Diario).

## Instalação e execução

Pré-requisitos:
- Node.js (recomendado v18+)
- npm (ou yarn)
- Expo CLI (opcional para execução global) — use `npx expo` se não quiser instalar globalmente.

Passos:

```bash
# instalar dependências
npm install

# executar o app (Expo)
npx expo start
```

Escolha abrir em um emulador Android/iOS ou via Expo Go no dispositivo.

## Banco de dados

O banco SQLite é criado automaticamente na inicialização do app. A função de setup está em `src/database/setupDb.ts` e cria as tabelas:

- `diario` (id, titulo, texto, data, cor)
- `gastos` (id, descricao, valor)
- `config` (chave, valor)
- `livros` (id, titulo, autor, nota, lidoEm)

## Notas de desenvolvimento

- O projeto usa TypeScript; tipagens estão em `src/types`.
- As dependências relevantes estão em `package.json` (Expo, `expo-sqlite`, `react-navigation`, entre outras).
- A inicialização do banco é chamada em `App.tsx` com `setupDatabase()`.
