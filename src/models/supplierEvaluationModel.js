import oracledb from 'oracledb'
// import fs from 'node:fs/promises';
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

export async function returnAllQuestions() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: result} = await con.execute(
            suppliersQueries.allQuestions,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 200,
            message: result
        }
    } catch(error) {
        await con.rollback();
        return {
            error,
            message: error.message
        };
    } finally {
        if(con) {
            await con.close();
        }
    }
}

export async function returnAllSuppliersEvaluations() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: result } = await con.execute(
            suppliersQueries.allSuppliersEvaluations,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 200,
            message: result
        }
    } catch (error) {
        await con.rollback();
        return {
            error,
            message: error.message
        }; 
    } finally {
        if(con) {
            await con.close
        }
    }
}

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

    const {rows: cdNextVal} = await con.execute(suppliersQueries.nextValAvaliaFornec);
    
    let binds = {
        nextVal: cdNextVal[0][0],
        cdForn: parseInt(form.cdForn),
        dtIni: form.dtIni,
        dtFim: form.dtFim,
        tp_nf: form.tpNf,
        categ: form.categ,
        crit: form.crit,
        conc: form.conc,
        obs: form.obs,
        usu: form.user,
        msgRetorno: {
            dir: oracledb.BIND_OUT,
            type: oracledb.STRING,
            maxSize: 4000
        },
        codeErr: {
            dir: oracledb.BIND_OUT,
            type: oracledb.NUMBER
        }
    };

    let result;
    try {
        result = await con.execute(
            suppliersQueries.insertSupplierEvaluation,
            binds
        );
        await con.commit();
    } catch (error) {
        await con.rollback()
        return {
            error,
            message: error.message
        }
    } finally {
        if(con) {
            await con.close();
        }
    }

    
    if(result.outBinds.codeErr != 201) {
        throw new Error(result.outBinds.msgRetorno)
    }
    
    return {
        msgRetorno: result.outBinds.msgRetorno,
        nextVal: binds.nextVal
    }
};

export async function insertQuestionnaire(quest) {
    const con = await dbConnection.getConnection();
    console.log(quest.questoes[0].idQuestao)

    try {

        let contador = 0;
        for ( const item of quest.questoes) {
            await con.execute(
                suppliersQueries.insertQuestionnaire,
                { 
                    nextVal: quest.nextVal,
                    questoes: quest.questoes[contador].idQuestao,
                    resposta: quest.questoes[contador].resposta
                },
                { autoCommit: false }
            );
            contador ++
            console.log(contador)
        }
        await con.commit()

        return { msgRetorno: 'Questoes inseridas'};
    } catch (error) {
        await con.rollback()
        return {
            error,
            message: error.message
        };
    } finally {
        if (con) {
            await con.close();
        };
    };


}

export async function updateEvaluation(full) {
    const con = await dbConnection.getConnection();

    const binds = {
        forn: parseInt(full.cdAF),
        conc: full.conc,
        usu: full.usu
    }
    console.log(binds)

    try {
        const r = await con.execute(
            suppliersQueries.updateEvaluation,
            binds,
            { autoCommit: true }
        );

        return {
            code: 200,
            message: "Atualização realizada."
        }

    } catch (error) {
        console.log(error)
        return {
            code: error.code,
            message: error.message
        }
    } finally {
        if(con) {
            await con.close();
        }
    }
};

export async function returnAllCategories() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: result } = await con.execute(
            suppliersQueries.allCategories,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 200,
            message: result
        }
    } catch(error) {
        throw new Error(error)
    } finally {
        if(con) {
            await con.close()
        };
    };
};

export async function reportGeneral(full){
    const con = await dbConnection.getConnection();

    const binds = full

    console.log(binds);

    return

    try {
        const { rows: result } = await con.execute(
            suppliersQueries.reportGeneral,
            binds,
            { outFomat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 200,
            message:  result
        }
    } catch (error) {
        return error
    }
};

export async function returnAllCompanies(){
    const con = await dbConnection.getConnection();

    try {
        const { rows: result } = await con.execute(
            suppliersQueries.allCompanies,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        console.log(result)

        return {
            code: 200,
            message: result
        }
    } catch (error) {
        return error;
    } finally {
        if(con) {
            await con.close()
        }
    }
};

export async function returnAllSectors() {
    const con = await dbConnection.getConnection();

    try {
        const { rows: result } = await con.execute(
            suppliersQueries.allSectors,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        )

        return {
            code: 200,
            message: result
        }
    } catch (error) {
        return error
    }
};

export async function returnAllAccountsPayable(full) {
    const con = await dbConnection.getConnection();

    let sqlComplet = suppliersQueries.allAccountsPayable;

    if (full.cdSet != null) {
        sqlComplet = '\t' + sqlComplet + '\t' + suppliersQueries.complementSet(full.cdSet) + '\n';
    };

    if (full.cdForn != null) {
        sqlComplet = '\t' + sqlComplet + '\t' + suppliersQueries.complementForn(full.cdForn) + '\n';
    };

    if (full.cdConPag != null) {
        sqlComplet = '\t' + sqlComplet + '\t' + suppliersQueries.complementConPag(full.cdConPag) + '\n';
    }

    console.log(sqlComplet)

    try {
        const { rows: result} = await con.execute(
            sqlComplet,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        // console.log(result)
        return {
            code: 200,
            message: result
        }
    } catch (error) {
        return error;
    } finally {
        if(con) {
            await con.close()
        }
    }
};