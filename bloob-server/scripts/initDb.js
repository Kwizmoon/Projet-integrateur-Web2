/* Script pour creer la bd qui joue les 2 fichiers sql */


// Charge le fichier .env dans process.env pour utiliser DB_FILE
import 'dotenv/config';
// Module Node pour lire des fichiers
import fs from 'node:fs';
import Database from 'better-sqlite3';

const db = new Database(process.env.DB_FILE ?? 'bloob.db');
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync('sql/schema.sql', 'utf-8'));
db.exec(fs.readFileSync('sql/seed.sql', 'utf-8'));
console.log('Database ready!');