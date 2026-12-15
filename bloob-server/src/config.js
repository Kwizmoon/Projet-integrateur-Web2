import 'dotenv/config';

// Retourne une erreur si le jwt est pas dans .env  Server ne commence pas sans
function required(nom) {
    const value = process.env[nom];
    if (!value) throw new Error(`Missing ${nom} in .env`);
    return value;
}

export const config = {
    port: Number(process.env.PORT ?? 3000),
    jwtSecret: required('JWT_SECRET'),
    dbFile: process.env.DB_FILE ?? 'bloob.db',
    clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'
}