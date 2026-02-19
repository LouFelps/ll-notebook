import * as SQLite from 'expo-sqlite';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export const getDb = async () => {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('meunotebook.db');
  }
  return dbInstance;
};

export async function setupDatabase() {
  const db = await getDb();
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS diario (
      id TEXT PRIMARY KEY NOT NULL,
      titulo TEXT NOT NULL,
      texto TEXT NOT NULL,
      data TEXT NOT NULL,
      cor TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gastos (
      id TEXT PRIMARY KEY NOT NULL,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS config (
      chave TEXT PRIMARY KEY NOT NULL,
      valor TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS livros (
      id TEXT PRIMARY KEY NOT NULL,
      titulo TEXT NOT NULL,
      autor TEXT NOT NULL,
      nota INTEGER NOT NULL,
      lidoEm TEXT NOT NULL
    );
  `);
}