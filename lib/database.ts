import * as SQLite from 'expo-sqlite';

let database: SQLite.SQLiteDatabase | null = null;

export const setupDatabase = async () => {
    database = await SQLite.openDatabaseAsync('skycast.db');
    await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
  `);
};

export const getAllFavorites = async () => {
    if (!database) await setupDatabase();
    const results = await database!.getAllAsync('SELECT * FROM favorites ORDER BY created_at DESC');
    return results;
};

export const addFavorite = async (name: string, lat: number, lon: number) => {
    if (!database) await setupDatabase();

    // Check limit
    const existing = await database!.getAllAsync('SELECT * FROM favorites');
    if (existing.length >= 5) {
        throw new Error('Maximum of 5 favorites allowed.');
    }

    // Check duplicate
    const duplicate = existing.find((row: any) => row.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
        throw new Error('Location already in favorites.');
    }

    const result = await database!.runAsync(
        'INSERT INTO favorites (name, lat, lon) VALUES (?, ?, ?)',
        name,
        lat,
        lon
    );
    return result;
};

export const deleteFavorite = async (id: number) => {
    if (!database) await setupDatabase();
    const result = await database!.runAsync('DELETE FROM favorites WHERE id = ?', id);
    return result;
};
