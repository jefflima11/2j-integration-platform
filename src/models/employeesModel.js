import getConnection from '../database/connection.js';
import returnAllEmployees from '../queries/employeeQueries.js';
import oracledb from 'oracledb';

export async function allEmployees() {
    const connection = await getConnection();

    try {
        const { rows: rows } = await connection.execute(
            returnAllEmployees,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return rows;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

export default {
    allEmployees
}