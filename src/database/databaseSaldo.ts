import { getDb } from './setupDb';

export async function updateSaldoNoBanco(valor: number) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO config (chave, valor) VALUES (?, ?)',
    ['saldo', valor.toString()]
  );
}

export async function selectSaldoDoBanco() {
  const db = await getDb();
  const result = await db.getFirstAsync<{ valor: string }>(
    'SELECT valor FROM config WHERE chave = ?',
    ['saldo']
  );
  return result ? parseFloat(result.valor) : 0;
}

export async function clearSaldoData() {
  const db = await getDb();
  await db.runAsync('DROP TABLE config');
  await db.runAsync(`
    CREATE TABLE config (
      chave TEXT PRIMARY KEY NOT NULL,
      valor TEXT NOT NULL
    );
  `)
}