import { setDbConfig } from '../database/configuration.js';
import connection from '../database/connection.js';
import tableServices from '../services/tableServices.js';

async function setDatabase(req, res) {

    const {
        userDB,
        passwordDB,
        connectDB,
        dirDB,
        secretKeyDB
    } = req.body;

    try {
        const config = {
            userDB,
            passwordDB,
            connectDB,
            dirDB,
            secretKeyDB
        };

        setDbConfig({
            userDB,
            passwordDB,
            connectDB,
            dirDB,
            secretKeyDB
        });

        await connection.createPool(config);

        res.status(201).json({
            message: 'Banco configurado e pool criado com sucesso'
        });
    } catch (err) {
        res.status(500).json({
            message: 'Erro ao configurar banco de dados',
            err
        });
    }
};

async function createObjects(req, res) {

    try {
        const r = await tableServices.verifyTables();
        console.log(r)

        res.status(200).json(r)
    } catch (err) {
        console.log(err)
    }
}

export default {
    setDatabase,
    createObjects
}