import getConnection from '../database/connection.js';
import infQueries from '../queries/informationsQueries.js';

async function allInfs() {
    const connection = await getConnection();

    try {
        const { rows: [[infs]] } = await connection.execute(infQueries.allInf);
        return infs;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

export default {
    allInfs
}