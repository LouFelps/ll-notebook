import { Livro } from '../types/Livro';
import { getDb } from './setupDb';

export async function selectLivrosData() {
  const db = await getDb();
  return await db.getAllAsync<Livro>('SELECT * FROM livros ORDER BY titulo ASC');
}

export async function updateLivrosData(titulo: string, autor: string, nota: number, id: string) {
    const db = await getDb();
    await db.runAsync(
        'UPDATE livros SET titulo = ?, autor = ?, nota = ? WHERE id = ?',
        [titulo, autor, nota, id]
    );
}

export async function createLivroData(livro: Livro) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO livros (id, titulo, autor, nota, lidoEm) VALUES (?, ?, ?, ?, ?)',
    [livro.id, livro.titulo, livro.autor, livro.nota, livro.lidoEm]
  );
}

export async function deleteLivroData(id: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM livros WHERE id = ?', [id]);
}

export async function clearLivroData() {
  const db = await getDb();
  await db.runAsync('DROP TABLE livros');
  await db.runAsync(`
      CREATE TABLE livros (
        id TEXT PRIMARY KEY NOT NULL,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        nota INTEGER NOT NULL,
        lidoEm TEXT NOT NULL
    );
    `)
}