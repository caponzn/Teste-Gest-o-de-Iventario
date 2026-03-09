import fs from 'fs/promises';
import path from 'path';

const DB_DIR = path.join(process.cwd(), 'database');

export async function readDB<T>(filename: string): Promise<T[]> {
    try {
        const filePath = path.join(DB_DIR, `${filename}.json`);
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data) as T[];
    } catch (error) {
        console.error(`Error reading ${filename}.json:`, error);
        return [];
    }
}

export async function writeDB<T>(filename: string, data: T[]): Promise<boolean> {
    try {
        const filePath = path.join(DB_DIR, `${filename}.json`);
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    } catch (error) {
        console.error(`Error writing ${filename}.json:`, error);
        return false;
    }
}
