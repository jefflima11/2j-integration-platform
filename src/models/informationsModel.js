import * as dbConnection from '../database/connection.js';
import * as infosQueries from '../queries/informationsQueries.js';

export async function allInfos() {
    const connection = await dbConnection.getConnection();

    try {
        const { rows: [[infs]] } = await connection.execute(infosQueries.allInfos);
        return infs;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};