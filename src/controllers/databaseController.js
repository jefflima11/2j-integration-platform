import { setDbConfig } from '../database/configuration.js';
import * as dbConnection from '../database/connection.js';
import * as tables from '../services/tableServices.js';

export async function setDatabase(req, res) {

    const {
        userDB,
        passwordDB,
        connectDB,
        dirDB,
        secretKeyDB
    } = req.body;

    if(!userDB || !passwordDB || !connectDB || !dirDB || !secretKeyDB) {
        throw new Error ("Erro no apontamento do banco, por favor revisar o dados informados.")
    }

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

        await dbConnection.createPool(config);

        res.status(201).json({
            message: 'Banco configurado e pool criado com sucesso'
        });
    } catch (error) {
        res.status(500).json();
    }
};

export async function createObjects(req, res) {

    try {
        const r = await tables.verifyTables();
        console.log(r)

        res.status(200).json(r)
    } catch (err) {
        console.log(err)
    }
}