import oracledb from 'oracledb';
import * as dbConnection from '../database/connection.js';
import * as satisfactionQueries from '../queries/satisfactionSurveyQueries.js';

export async function patInf(atendimento) {
    const connection = await dbConnection.getConnection();

    try {
        const { rows: rows } = await connection.execute(
            satisfactionQueries.patientInformation,
            { atend: atendimento },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return rows;
    } catch (error) {
        throw new Error('Erro ao buscar informações do paciente');
    } finally {
        connection.close();
    }
};

export async function infoDiscPat() {
    const connection = await dbConnection.getConnection();

    try {
        const r = await connection.execute(
            satisfactionQueries.dischargedPatients,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (r.rows.length === 0) {
            return {
                code: 200,
                msg: 'Nenhum Atendimento com alta hospitalar encontrado'
            }
        }

        return {
            code: 200,
            msg: {
                data: r.rows,
                total: r.rows.length
            }
        };
    } catch (err) {
        return {
            code: 500,
            msg: err.message
        };
    } finally {
        if (connection) {
            await connection.close();
        }
    }
};