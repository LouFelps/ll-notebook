import { Gasto} from '../types/Gasto';
import { getDb } from './setupDb';

export async function createGastoData(id: string, descricao: string, valor: number) {
    const db = await getDb();
    await db.runAsync('INSERT INTO gastos (id, descricao, valor) VALUES (?, ?, ?)', [id, descricao, valor]);
}

export async function updateGastoData(id: string, descricao: string, valor: number) {
    const db = await getDb();
    await db.runAsync('UPDATE gastos SET descricao = ?, valor = ? WHERE id = ?', [descricao, valor, id]);
}

export async function selectGastosData() {
    const db = await getDb();
    return await db.getAllAsync<Gasto>('SELECT * FROM gastos');
}

export async function deleteGastoData(id: string) {
    const db = await getDb();
    await db.runAsync('DELETE FROM gastos WHERE id = ?', [id]);
}

export async function clearGastosData() {
  const db = await getDb();
  await db.runAsync('DROP TABLE gastos');
  await db.runAsync(`
    CREATE TABLE gastos (
      id TEXT PRIMARY KEY NOT NULL,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL
    );
  `)
}