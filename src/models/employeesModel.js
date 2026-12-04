import * as dbConnection from '../database/connection.js';
import * as employeeQueries from '../queries/employeeQueries.js';
import oracledb from 'oracledb';

export async function allEmployees() {
    const connection = await dbConnection.getConnection();

    try {
        const { rows: rows } = await connection.execute(
            employeeQueries.returnAllEmployees,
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