import oracledb from 'oracledb';
import connection from "../database/connection.js";
import tablesQueries from '../queries/tablesQueries.js'

async function verifyTables() {
    const con = await connection.getConnection();

    // try {
    //     const r = await con.execute(
    //         tablesQueries.verifyViewTables,
    //         {},
    //         { outFormat: oracledb.OUT_FORMAT_OBJECT }
    //     );



    //     return r
    // } catch (err) {
    //     return {
    //         code: err.code,
    //         message: err.message
    //     }
    // }

    const r = await con.execute(
        tablesQueries.verifyViewTables,
        {},
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    console.log(r)

};

// async function createTables() {
//     try {

//     } catch (err) {

//     }
// };


export default {
    verifyTables
}