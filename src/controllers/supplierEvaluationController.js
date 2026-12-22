import * as supplierModel from '../models/supplierEvaluationModel.js'

export async function allSuppliers(req, res) {
    try {
        const r = await supplierModel.returnAllSuppliers();

        res.status(r.code).json(
            r.message,
            r.location
        );
    } catch(err) {
        res.status(err.code).json({
            message: err.message,
            local: err.location
        })
    }
};

export async function allQuestions(req, res) {
    try {

        const r = await supplierModel.returnAllQuestions();

        res.status(r.code).json(
            r.message,
            r.location
        );
    } catch (error) {
        res.status(500).json(error.message);
    }
}

export async function allSuppliersEvaluations(req, res) {
    try {
        const r = await supplierModel.returnAllSuppliersEvaluations();

        res.status(200).json(
            r.message,
            r.location
        )
    } catch (error) {
        res.status(500).json(error.message)
    }
}

// export async function sync(req, res) {
//     try {
//         // const r = await supplierModel.verifyObjects();
//         const dbObjects = await supplierModel.dbObjects();

//         res.status(r.code).json(
//             r.message, 
//             r.location
//         );
//     } catch(err) {
//         // 
//     }
// }

export async function newEvaluation(req, res) {
    try {
        let form = { 
            cdForn: req.params.id,
            dtAval: req.body.data_avaliacao, 
            dtIni: req.body.data_inicio_avaliacao, 
            dtFim: req.body.data_final_avaliacao, 
            tpNf: req.body.tipo_nf,
            categ: req.body.categoria,
            crit: req.body.criticidade,
            obs: req.body.observacao,
            conc: req.body.conclusao,
            user: req.user.user
        };

        let quest = {
            questoes: req.body.questoes
        };

        // verifica se o id do fornecedor foi informado
        if(!form.cdForn) {
            throw new Error('Id do fornecedor nao informado')
        };
        
        // verifica se os campos de data foram informados
        if(!form.dtAval && !form.dtIni && !form.dtFim) {
            throw new Error('Data/período da avaliação não informada.')
        } else if (!form.dtAval) {
            if (!form.dtIni) {
                throw new Error('Data de inicio não informada.')
            } else if (!form.dtFim) {
                throw new Error('Data de final não informada.')
            }
        }
        
        // valida se apenas um tipo de data foi informado
        if (form.dtAval && (form.dtIni || form.dtFim)) {
            throw new Error('Informe apenas um tipo de data.')
        }
        
        // converte a data de "string" para "date"
        if (form.dtAval) {
            form.dtIni = new Date(form.dtAval);
            form.dtFim = new Date(form.dtAval);
            delete form.dtAval;
        } else {
            form.dtIni = new Date(form.dtIni);
            form.dtFim = new Date(form.dtFim);
            delete form.dtAval;
        }
        
        // valida se o tipo de nf foi informado
        if(!form.tpNf) {
            throw new Error('Tipo da NF, não informada.');
        };

        // valida se "categoria" foi informada
        if(!form.categ) {
            throw new Error('Categoria não informada.');
        };

        // valida se "criticidade" foi informada
        if(!form.crit) {
            throw new Error('Criticidade não informada.');
        };

        // valida se "questoes" foram informadas
        if(!quest) {
            throw new Error('Questões não informadas.');
        };

        const resultInsertEvaluation = await supplierModel.insertEvaluation(form);
        quest.nextVal =  resultInsertEvaluation.nextVal

        const resultInsertQuestionnaire = await supplierModel.insertQuestionnaire(quest);
    
        let r = {
            resultInsertEvaluation: resultInsertEvaluation.msgRetorno,
            resultInsertQuestionnaire
        }

        res.status(200).json(r)
    } catch (error) {
        res.status(500).json(error.message);
    }
};

export async function updateEvaluation(req, res) {
    let cdAvaliaFornec = req.params.id;
    let usu = req.user.user;
    let conc = req.body.conclusao;
    let quest = req.body.questions;

    let full = {
        cdAF: cdAvaliaFornec,
        usu,
        conc,
        quest
    }

    try {
        const r = await supplierModel.updateEvaluation(full);

        res.status(r.code).json(r.message)
    } catch (error) {
        res.status(500).json(
            error.messsage
        )
    }
};

export async function allCategories(req, res) {
    try {
        const r = await supplierModel.returnAllCategories();

        res.status(r.code).json(r.message)
    } catch (error) {
        res.status(500).json(error)
    }
};

export async function rGeneral(req, res) {

    res.status(200).json('Rota em desenolvimento...')

    // const full = {
    //     dtIni: req.body.data_inicial,
    //     dtFim: req.body.data_final,
    //     tpNf: req.body.tipo_nf,
    //     cat: req.body.categoria,
    //     set: req.body.setor,
    //     forn: req.body.fornecedor,
    //     clas: req.body.classificacao,
    //     incDet: req.body.inclui_detalhe
    // }

    // try {
    //     const result = await supplierModel.reportGeneral(full);

    //     res.status(result.code).json(result.message)
    // } catch (error) {
    //     res.status(500).json(error)
    // };
};

export async function allCompanies(req, res) {
    try {
        const result = await supplierModel.returnAllCompanies();
        console.log('ok')
        res.status(result.code).json(result.message);
    } catch (error) {
        res.status(500).json(error)
    }
};

export async function allSectors(req, res) {
    try {
        const result = await supplierModel.returnAllSectors();

        res.status(result.code).json(result.message);
    } catch (error) {
        res.status(500).json(error)
    }
};

export async function allAccountsPayable(req, res) {
    let full = {
        cdSet: req.body.cd_setor,
        cdForn: req.body.cd_fornecedor,
        cdConPag: req.body.cd_con_pag
    }

    try {
        const result = await supplierModel.returnAllAccountsPayable(full);

        res.status(result.code).json(result.message)
    } catch (error) {
        res.status(500).json(error)
    }
}