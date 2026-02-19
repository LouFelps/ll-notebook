import { Diario } from '../types/Diario';
import { getDb } from './setupDb';

export async function updateDiarioData(titulo: string, texto: string, id: string) {
    const db = await getDb();
    await db.runAsync(
        'UPDATE diario SET titulo = ?, texto = ? WHERE id = ?',
        [titulo, texto, id]
    );
}

export async function createDiarioData(
    id: string,
    titulo: string,
    texto: string,
    data: string,
    cor: string
) {
    const db = await getDb();
    await db.runAsync(
        'INSERT INTO diario (id, titulo, texto, data, cor) VALUES (?, ?, ?, ?, ?)',
        [id, titulo, texto, data, cor]
    );
};

export async function selectDiarioData() {
    const db = await getDb();
    const todasAsNotas = await db.getAllAsync<Diario>('SELECT * FROM diario ORDER BY id DESC');
    return todasAsNotas;
};

export async function deleteDiarioData(id: string) {
    const db = await getDb();
    await db.runAsync('DELETE FROM diario WHERE id = ?', [id]);
};

export async function clearDiarioData() {
  const db = await getDb();
  await db.runAsync('DROP TABLE diario');
  await db.runAsync(`
    CREATE TABLE diario (
      id TEXT PRIMARY KEY NOT NULL,
      titulo TEXT NOT NULL,
      texto TEXT NOT NULL,
      data TEXT NOT NULL,
      cor TEXT NOT NULL
    );
  `)
}