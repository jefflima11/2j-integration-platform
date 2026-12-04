import * as dbConnection from '../database/connection.js';
import { importCache } from '../cache/importCache.js';
import oracledb from 'oracledb';
import * as billingQueries from '../queries/billingProceduresQuerie.js';

async function unconfiguredProcedures() {
    const conn = await dbConnection.getConnection();

    try {
        const verifyImpBra = await conn.execute(billingQueries.verifyImpBra, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
        console.log("  # Retornando verificacao da imp_bra")
        return verifyImpBra;
    } finally {
        await conn.close();
    }
};

async function unconfiguredProceduresSimpro() {
    const conn = await dbConnection.getConnection();

    try {
        const { rows: verifyImpSimpro } = await conn.execute(
            billingQueries.verifyImpSimpro,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return verifyImpSimpro;
    } finally {
        await conn.close();
    };
}

export async function validProcedures(preValidValues) {
    const conn = await dbConnection.getConnection();

    try {
        // Limpa a tabela de de-para antes de inserir novos dados
        console.log("  # Limpeza da tabela de importacao")
        await conn.execute('DELETE FROM dbahums.de_para_hums', [], { autoCommit: true });

        // Prepara os dados em formato de array de objetos
        const bindDefs = preValidValues.map(item => ({
            tiss: item.tiss,
            valor: item.valor,
            tuss: item.tiss
        }));

        // Executa todas as inserções de uma só vez
        await conn.executeMany(
            billingQueries.insertImport,
            bindDefs,
            { autoCommit: true }
        );

        // Verifica os procedimentos de de-para com os procedimentos do imp_bra
        const procedures = await unconfiguredProcedures();

        console.log("  # Retornando informacoes de procedimento");
        console.log("    nao configurados.");
        return procedures;

    } catch (err) {
        return err;
    } finally {
        await conn.close();
    }


};

export async function importProcedures(preValidValues) {
    const conn = await dbConnection.getConnection();

    await conn.execute('DELETE FROM dbahums.de_para_hums', [], { autoCommit: true });
    console.log("limpeza da tabela de importacao")

    try {
        const result = await conn.executeMany(
            billingQueries.insertImport,
            preValidValues,
            {
                autoCommit: false,
                bindDefs: {
                    tiss: {
                        type: oracledb.STRING,
                        maxSize: 50
                    },
                    valor: {
                        type: oracledb.NUMBER
                    },
                    tuss: {
                        type: oracledb.STRING,
                        maxSize: 50
                    }
                }
            }
        );
        await conn.commit();

        console.log("Insercao na tabela de importacao realizada!");

        // Veririfica os procedimento de importação com a tabela imp_simpro
        const procedures = await unconfiguredProceduresSimpro();

        return procedures;
    } catch (err) {
        return err;
    } finally {
        await conn.close();
    };
};

export async function confirmProcedures(competencia) {
    const conn = await dbConnection.getConnection();

    let data = new Date(competencia);

    try {
        // recolhe informações da planilha em cache
        const cache = importCache.get("planilha");

        let codeTable;
        if (cache.tableType === 'med') {
            codeTable = 1;
        } else {
            codeTable = 50;
        };

        const { rows: verifyValid } = await conn.execute(
            billingQueries.verifyValid,
            {
                tab_fat: codeTable,
                data
            },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        console.log(verifyValid)

        if (verifyValid.length > 0) {
            return {
                code: 409,
                msg: 'ja existe atualizacao com a competencia atual'
            };
        };
        let confirmProcedures;
        if (codeTable === 1) {
            confirmProcedures = await conn.execute(
                billingQueries.consultConfirmMed,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );
        } else {
            confirmProcedures = await conn.execute(
                billingQueries.consultConfirmMat,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );
        }
        
        
        if (confirmProcedures.length === 0) {
            return {
                code: 409,
                msg: 'Não existe importação a ser confirmada.'
            };
        };
        
        if (confirmProcedures.rows.length === 0) {
            return {
                code: 201,
                msg: 'Sem dados para confirmar, por favor importe o arquivo de atualização'
            }
        }
        // return

        // Inserção dos valores na tabela de improtação
        let proceduresToUpdate = await conn.executeMany(
            billingQueries.confirmProcedures,
            confirmProcedures.rows.map(item => ({
                pro_fat: item.CD_PRO_FAT,
                new_value: item.NEW_VALUE,
                codeTable,
                comp: data
            })),
            { autoCommit: true }
        );

        // Limpa tabela de importação
        await conn.execute('delete from dbahums.de_para_hums', [], { autoCommit: true });

        return {
            code: 200,
            msg: 'Atualizacao',
            qtd: proceduresToUpdate.rowsAffected,
            codeTable
        };

    } finally {
        await conn.close();
    }
};

export async function deleteCompetence() {
    const conn = await dbConnection.getConnection();

    const { rows: verifyLastCompetence } = await conn.execute(`
            select
                1
            from 
                    dbamv.val_pro 
            where 
                trunc(dt_vigencia, 'mm') = trunc(sysdate, 'mm')
                and trunc(dt_vigencia, 'yyyy') = trunc(sysdate, 'yyyy')
                and cd_tab_fat = 1
            group by 1
        `,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (verifyLastCompetence.length === 0) {
        return {
            code: 201,
            msg: 'Não foi póssivel deletar, não existe competência atual, atualizada.'
        };
    };


    try {
        // 
        await conn.execute(`
                delete
                from 
                    dbamv.val_pro 
                where 
                    trunc(dt_vigencia, 'mm') = trunc(sysdate, 'mm')
                    and trunc(dt_vigencia, 'yyyy') = trunc(sysdate, 'yyyy')
            `,
            [],
            { autoCommit: true }
        );
        console.log('Ultima vigencia de valores deletada.')

        return {
            code: 200,
            msg: 'Última competência deletada com sucesso!'
        };

    } catch (err) {
        // 
        return {
            code: 500,
            msg: 'Erro ao tentar deletar última competência.',
            error: err
        };

    } finally {
        await conn.close();
    }
}

export async function deleteCompetenceId(idTable) {
    const conn = await dbConnection.getConnection();

    const { rows: verifyLastCompetence } = await conn.execute(`
        select
            1
        from
            dbamv.val_pro
        where
            trunc(dt_vigencia, 'mm') = trunc(sysdate, 'mm')
            and trunc(dt_vigencia, 'yyyy') = trunc(sysdate, 'yyyy')
            and cd_tab_fat = 50
        `,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (verifyLastCompetence.length === 0) {
        return {
            code: 409,
            msg: 'Não foi possivel deletar, a competência informada não existe.'
        }
    }

    try {

        const r = await conn.execute(`
                delete
                from 
                    dbamv.val_pro 
                where 
                    trunc(dt_vigencia, 'mm') = trunc(sysdate, 'mm')
                    and trunc(dt_vigencia, 'yyyy') = trunc(sysdate, 'yyyy')
                    and cd_tab_fat = :idTable
            `,
            [idTable],
            { autoCommit: true }
        );

        console.log({ resultDelete: r.rowsAffected });

        if (r.rowsAffected === 0) {
            return {
                code: 409,
                msg: 'Não existe competência a ser deletada'
            }
        }

        return {
            code: 200,
            msg: `Total de ${r.rowsAffected} registro deletados da tabela ${idTable}`
        }
    } catch (err) {
        return {
            code: 500,
            msg: err
        }
    }

};

export async function deleteCompetenceIdComp(comp) {
    const conn = await dbConnection.getConnection();

    try {
        const data = new Date(comp.competencia);

        const codTable = parseInt(comp.idTable);

        const sql = `
            select 
                1
            from 
                dbamv.val_pro 
            where 
                trunc(dt_vigencia) = :data
                and cd_tab_fat = :codTable
            `;

        const result = await conn.execute(
            sql,
            { data, codTable },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows.length === 0) {
            console.log('sem resultados a mostrar')

            return {
                code: 409,
                msg: 'Não existe competência com os parâmetros informados'
            };
        } else {
            console.log('Variavel existe')
        }


        const sqlDelete = `
            delete
            from
                dbamv.val_pro
            where
                trunc(dt_vigencia) = :data
                and cd_tab_fat = :codTable
        `;

        const r = await conn.execute(
            sqlDelete,
            {
                data,
                codTable
            },
            { autoCommit: true }
        );

        return {
            code: 202,
            msg: 'Dados deletados com sucesso'
        };
    } catch (err) {
        return {
            code: 501,
            msg: err
        };
    }

}

export async function getCompetenceAnalModel(idTable, comp) {
    const conn = await dbConnection.getConnection();

    let sql = `
        select
            *
        from
            dbamv.val_pro
        where
            trunc(dt_vigencia) >= :comp
    `;

    let binds;

    if (!idTable) {
        binds = {
            comp
        };
        sql += `and cd_tab_fat in (1, 50)`;
    } else {
        binds = {
            comp,
            idTable
        };
        sql += `and cd_tab_fat = :idTable`;
    }


    try {
        const r = await conn.execute(
            sql,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (r.rows.length === 0) {
            return {
                code: 409,
                msg: 'Sem registros a retornar, nos parâmestro informados'
            }
        } else {
            return {
                code: 200,
                msg: r.rows
            }
        }
    } catch (err) {
        return {
            code: 501,
            msg: err
        }
    };
};

export async function getCompetenceSyntModel(idTable, comp) {
    const conn = await dbConnection.getConnection();

    let sql = `
        select
            to_char(vp.dt_vigencia, 'dd/mm/yyyy') competencia,
            count(*) total,
            vp.cd_tab_fat,
            tf.ds_tab_fat
        from
            dbamv.val_pro vp
            inner join dbamv.tab_fat tf
              on vp.cd_tab_fat = tf.cd_tab_fat
        where
            trunc(vp.dt_vigencia) >= :comp`;

    const groupBy = `
        group by
            to_char(vp.dt_vigencia, 'dd/mm/yyyy'),
            vp.cd_tab_fat,
            tf.ds_tab_fat
    `;
    let binds;

    if (!idTable) {
        binds = {
            comp
        };

        sql += `
        and vp.cd_tab_fat in (1, 50)`;
        sql += groupBy;
    } else {
        binds = {
            comp,
            idTable
        };

        sql += `
        and vp.cd_tab_fat = :idTable`;
        sql += groupBy;
    }

    // console.log(sql + `${binds.idTable}`)
    try {
        const r = await conn.execute(
            sql,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            code: 201,
            msg: r.rows
        }
    } catch (err) {
        return {
            code: 501,
            msg: err
        }
    }
}
