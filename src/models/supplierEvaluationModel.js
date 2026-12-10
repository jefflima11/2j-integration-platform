import oracledb from 'oracledb'
import fs from 'node:fs/promises';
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

export async function verifyObjects() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: r } = await con.execute(suppliersQueries.verifyObjects, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });

        return {
            code: 200,
            message: r,
            location: null
        }
    } catch(err) {
        return {
            code: 501,
            message: err.message,
            location: 'function / verifyObjects' 
        }
    }
    
};

// export async function dbObjects() {

//     try {

//         const data = JSON.parse(
//             await fs.readFile('./src/utils/dbObjects.json', 'utf-8')
//         );
        
//         data.sequences = [
//             'SEQ_LOG_ALTAS_ATENDIME',
//             'SEQ_CHECK_LIST',
//             'SEQ_LOG_LEITO',
//             'SEQ_IMPORT_FORNECEDOR',
//             'SEQ_IMPORT_CON_PAG',
//             'SEQ_LOG_SOLIC_LIMPEZA',
//             'SEQ_IMPORT_SETOR'
//         ]
        
//         await fs.writeFile(
//             './src/utils/dbObjects.json',
//             JSON.stringify(data, null, 4)
//         );
//         console.log('tst');
//         return;
//     } catch (err) {
//         console.error(err)
//     }

//     const keys = suppliersQueries;
//     console.log(Object.keys(keys))
//     return
// }

// export async function createsObjects() {
//     // 
// }

export async function insertEvaluation(form) {
    const con = await dbConnection.getConnection();

    let quest = form.quest.map(item => item.idQuestao);

    let binds = {
        dtIni: form.dtIni,
        dtFim: form.dtFim,
        tp_nf: form.tpNf,
        categ: form.categ,
        crit: form.crit,
        conc: form.conc,
        obs: form.obs,
        user: form.user
    };

    try {
        const r = await con.execute(
            suppliersQueries.insertSupplierEvaluation,
            binds
        );

        await con.commit();
    } catch (error) {
        return error.message
    }


    return binds
}