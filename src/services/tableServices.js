import oracledb from 'oracledb';
import * as dbConnection from "../database/connection.js";
import * as tablesQueries from '../queries/tablesQueries.js'

export async function verifyTables() {
    const con = await dbConnection.getConnection();

    const r = await con.execute(
        tablesQueries.verifyViewTables,
        {},
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (r.errorNum === 942) {
        await con.execute()
    }

};

// async function createTables() {
//     try {

//     } catch (err) {

//     }
// };