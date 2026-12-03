import oracledb from 'oracledb';
import connection from "../database/connection.js";
import tablesQueries from '../queries/tablesQueries.js'

async function verifyTables() {
    const con = await connection.getConnection();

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


export default {
    verifyTables
}