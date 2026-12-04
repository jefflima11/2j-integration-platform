import * as dbConnection from '../database/connection.js';
import oracledb from 'oracledb';
import fs from 'fs/promises';
import hospitalBedsQueries from '../queries/hospitalBedsQueries.js';

async function allHospitalBedsStatus() {
    const connection = await getConnection();

    try {
        const { rows: allHospitalBedsStatus } = await connection.execute(
            hospitalBedsQueries.allHospitalBedsStatus,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return allHospitalBedsStatus;
    } catch (err) {

    } finally {
        await connection.close();
    };
};

async function hospitalBedsStatus() {
    const connection = await getConnection();

    try {
        const { rows: hospitalBedsStatus } = await connection.execute(
            hospitalBedsQueries.hospitalBedsStatus,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return hospitalBedsStatus;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function cleaningRequest() {
    const connection = await getConnection();

    try {
        const { rows: cleaningRequests } = await connection.execute(
            hospitalBedsQueries.cleaningRequest,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return cleaningRequests;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function waitingConfirmation() {
    const connection = await getConnection();

    try {
        const { rows: waitingConfirmations } = await connection.execute(
            hospitalBedsQueries.waitingConfirmation,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return waitingConfirmations;
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function updateCleanRequest(request, user) {
    const connection = await getConnection();
    try {
        const { rows: [verifyRequest] } = await connection.execute(
            hospitalBedsQueries.verifyRequest,
            [request],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (!verifyRequest) {
            return 'Solicitação não encontrada';
        };

        if (verifyRequest['DT_INICIO_HIGIENIZA'] === null) {

            const userUppper = user.toUpperCase();

            const { rows: [employee] } = await connection.execute(`
                with raw_data as (
                    select
                        upper(u.cd_usuario) cd_usuario,
                        f.cd_func
                    from
                        dbahums.users u
                        inner join dbamv.funcionario f
                        on upper(u.nm_usuario) = upper(f.nm_func)
                )

                select
                    *
                from
                    raw_data
                where
                    cd_usuario = :userUppper
                `,
                { userUppper },
                { outFormat: oracledb.OUT_FORMAT_OBJECT });

            const cleaningRequest = await connection.execute(
                hospitalBedsQueries.startCleaning,
                { request, func: employee.CD_FUNC },
                { autoCommit: true }
            );

            if (cleaningRequest.rowsAffected === 1) {
                cleaningRequest.updateMessage = 'Limpeza iniciada com sucesso';
            }

            return cleaningRequest.updateMessage;
        } else if (verifyRequest['DT_HR_INI_ROUPARIA'] === null) {
            //ainda não implementado
        } else if (verifyRequest['DT_HR_INI_POS_HIGIENIZA'] === null) {
            const afterCleaning = await connection.execute(
                hospitalBedsQueries.updateAfterCleaning,
                [request],
                { autoCommit: true }
            );

            if (afterCleaning.rowsAffected === 1) {
                afterCleaning.updateMessage = 'Pos higienizacao iniciada com sucesso';
            }

            return afterCleaning.updateMessage;
        } else {
            return 'Solicitação aguardando confirmação ou já finalizada';
        }

    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function confirmCleanRequest(request, employee, observation, user) {

    // if (!employee) {
    //     return 'Funcionário é obrigatório para confirmar a solicitação';
    // };

    if (!observation) {
        observation = 'Sem observações';
    };

    const connection = await getConnection();

    try {

        const { rows: [verifyRequestComplete] } = await connection.execute(
            hospitalBedsQueries.requestComplete,
            [request],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (!verifyRequestComplete || verifyRequestComplete['SN_REALIZADO'] === 'S') {
            return 'Solicitação não encontrada ou já foi confirmada anteriormente';
        } else {
            const userUppper = user.toUpperCase();

            const { rows: [cdfunc] } = await connection.execute(`
                with raw_data as (
                    select
                        upper(u.cd_usuario) cd_usuario,
                        f.cd_func
                    from
                        dbahums.users u
                        inner join dbamv.funcionario f
                        on upper(u.nm_usuario) = upper(f.nm_func)
                )

                select
                    *
                from
                    raw_data
                where
                    cd_usuario = :userUppper
                `,
                { userUppper },
                { outFormat: oracledb.OUT_FORMAT_OBJECT });

            const { rows: [checkEmployee] } = await connection.execute(
                hospitalBedsQueries.checkEmployee,
                [cdfunc.CD_FUNC],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            if (!checkEmployee) {
                return 'Funcionário não encontrado';
            }

            try {
                const confirmationRequest = await connection.execute(
                    hospitalBedsQueries.confirmationRequest,
                    [cdfunc.CD_FUNC, observation, request],
                    { autoCommit: true }
                );

                if (confirmationRequest.rowsAffected === 1) {
                    confirmationRequest.confirmationMessage = 'Solicitação de limpeza confirmada com sucesso';
                }

                return confirmationRequest.confirmationMessage;

            } catch (err) {
                return err;
            }

        }

    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function refuseCleanRequest(request) {
    const connection = await getConnection();

    try {
        const { rows: [verifyRequest] } = await connection.execute(verifyRequestQuery, [request], { outFormat: oracledb.OUT_FORMAT_OBJECT });

        if (!verifyRequest) {
            return 'Solicitação não encontrada';
        } else if (verifyRequest['DT_HR_INI_POS_HIGIENIZA'] !== null) {
            const { rowsAffected: refuseCleanRequest } = await connection.execute(
                hospitalBedsQueries.refuseCleanRequest,
                { request },
                { autoCommit: true }
            );

            if (refuseCleanRequest === 1) {
                return 'Solicitação de limpeza recusada com sucesso';
            }
        } else {
            return 'Solicitação não esta em estado de limpeza finalizada para recusa';
        }
    } catch (err) {
        return err;
    } finally {
        await connection.close();
    };
};

async function checkListForm(params, signature) {
    let connection;

    const imageBuffer = await fs.readFile(signature.path);

    try {
        connection = await getConnection();

        const cleanParams = { ...params };

        const result = await connection.execute(
            hospitalBedsQueries.checkListForm,
            [
                cleanParams.solicLimp,
                cleanParams.tipo,
                cleanParams.userName,
                cleanParams.leito,
                cleanParams.tv,
                cleanParams.cama,
                cleanParams.travesseiro,
                cleanParams.enxoval,
                cleanParams.sofa,
                cleanParams.poltrona,
                cleanParams.escada,
                cleanParams.toalha,
                cleanParams.telefone,
                cleanParams.observacao,
                cleanParams.cd_atendimento,
                {
                    val: imageBuffer,
                    type: oracledb.BLOB
                },
                cleanParams.cadeira,
                cleanParams.controle_tv,
                cleanParams.controle_ar,
                cleanParams.carrinho_refeicao,
                cleanParams.frigobar,
                cleanParams.suporte_soro,
                cleanParams.pertences_pessoais,
                cleanParams.ds_pertences
            ],
            { autoCommit: true }
        );

        return {
            message: 'Formulário inserido com sucesso',
            rowsAffected: result.rowsAffected
        };

    } catch (err) {
        console.error("Oracle error:", err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (e) {
                console.error("Error closing connection:", e);
            }
        }
    }
}

async function verifyCheckout(cdLeito) {
    const connection = await getConnection();

    try {
        const { rows: [verifyCheckout] } = await connection.execute(
            hospitalBedsQueries.verifyCheckout,
            [cdLeito.cdLeito],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return verifyCheckout || { code: 501, message: 'Nao existe checkin para o leito informado' };
    } catch (err) {
        return err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (e) {
                console.error("Error closing connection:", e);
            }
        }
    }
}

export default {
    allHospitalBedsStatus,
    hospitalBedsStatus,
    cleaningRequest,
    waitingConfirmation,
    updateCleanRequest,
    confirmCleanRequest,
    refuseCleanRequest,
    checkListForm,
    verifyCheckout
}