import oracledb from 'oracledb';

let pool = null;

async function createPool(config) {
    if (pool) return pool;

    oracledb.initOracleClient({ libDir: config.dirDB });

    try {
        pool = await oracledb.createPool({
            user: config.userDB,
            password: config.passwordDB,
            connectString: config.connectDB,
            poolMin: 1,
            poolMax: 15,
            poolIncrement: 2,
            queueTimeout: 10000
        });
        return pool;
    } catch (err) {
        console.log(err)
    }
    console.log('tgst')

}

function isPoolReady() {
    return !!pool;
}

async function getConnection() {
    if (!pool) {
        throw new Error('Banco não configurado');
    }

    const conn = await pool.getConnection();
    conn.callTimeout = 15000;
    return conn;
}

export default {
    getConnection,
    createPool
}