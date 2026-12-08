import oracledb from 'oracledb'
import * as dbConnection from '../database/connection.js';
import * as suppliersQueries from '../queries/supplierEvaluationQueries.js'

export async function returnAllSuppliers() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: r } = await con.execute(
            suppliersQueries.allSuppliers,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 200,
            message: r,
            local: "function/returnAllSuppluiers"
        }
    } catch(err) {
        
    } finally {
        if(con) {
            await con.close();
        };
    };
};
