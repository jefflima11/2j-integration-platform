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
        const id = req.params;
        let form = { 
            dtAval: req.body.data_avaliacao, 
            dtIni: req.body.data_inicio_avaliacao, 
            dtFim: req.body.data_final_avaliacao, 
            tpNf: req.body.tipo_nf,
            categ: req.body.categoria,
            crit: req.body.criticidade,
            quest: req.body.questoes,
            obs: req.body.observacao,
            conc: req.body.conclusao,
            user: req.user.user
        };
        const { dtAval, dtIni, dtFim, tpNf, categ, crit, quest, obs, conc } = form
        
        // verifica se o id do fornecedor foi informado
        if(!id) {
            throw new Error('Id do fornecedor nao informado')
        };

        // verifica se os campos de data foram informados
        if(!dtAval && !dtIni && !dtFim) {
            throw new Error('Data/período da avaliação não informada.')
        } else if (!dtAval) {
            if (!dtIni) {
                throw new Error('Data de inicio não informada.')
            } else if (!dtFim) {
                throw new Error('Data de final não informada.')
            }
        }

        // valida se apenas um tipo de data foi informado
        if (dtAval && (dtIni || dtFim)) {
            throw new Error('Informe apenas um tipo de data.')
        }

        // converte a data de "string" para "date"
        let dataAval;
        if(dtAval) {
            dataAval = new Date(dtAval);
        } else {
            dataAval = {
                ini: new Date(dtIni),
                fim: new Date(dtFim)
            };
        };
        
        // valida se o tipo de nf foi informado
        if(!tpNf) {
            throw new Error('Tipo da NF, não informada.');
        };

        // valida se "categoria" foi informada
        if(!categ) {
            throw new Error('Categoria não informada.');
        };

        // valida se "criticidade" foi informada
        if(!crit) {
            throw new Error('Criticidade não informada.');
        };

        // valida se "questoes" foram informadas
        if(!quest) {
            throw new Error('Questões não informadas.');
        };

        // valida conclusão do formulario
        // if(conc === 'n') {
        //     form.conc = 'N'
        // }

        const r = await supplierModel.insertEvaluation(form);

        res.status(200).json(r)
    } catch (error) {
        res.status(500).json(error.message)
    }
}