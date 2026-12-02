import { importCache } from '../cache/importCache.js';
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import billingProcedureModel from '../models/billingProceduresModel.js';
import importServices from '../services/importServices.js'

async function importFile(req, res, next) {

    try {
        const pathName = path.parse(req.file.originalname).name;

        let tableType;
        if (pathName.toLowerCase().includes('med')) {
            tableType = 'med'
        } else if (pathName.toLowerCase().includes('mat')) {
            tableType = 'mat';
        } else {
            res.status(400).json({ message: 'Planilha não aceita. Carregue uma planilha de materiais ou medicamentos, ou renomeie a planilha conforme a atualização desejada' });
            return;
        };

        const filePath = req.file.path;

        // Guardando informações sobre a planilha em cache para ser usada posteriormente.
        importCache.set("planilha", {
            fieldname: req.file.fieldname,
            originalname: path.parse(req.file.originalname).name,
            tableType
        });

        // Tratamento das planilhas de acordo com o tipo (med = medicamentos / mat = materiais)
        let data;
        let total;
        let retorno;
        if (tableType === 'med') {

            // Processo de leitura do arquivo de planilha de medicamentos
            // ### O bloco de código precisa ser refeito em um novo arquivo, possivelmente em um services.
            const workbook = XLSX.readFile(filePath);
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            data = XLSX.utils.sheet_to_json(worksheet);

            if (!data || data.length === 0) {
                return res.status(400).json({ error: 'O arquivo Excel está vazio, não contém dados ou está em modo de leitura.' });
            }

            const tempFilePath = path.join(`temp/${pathName}(dados processados).json`);
            fs.writeFileSync(tempFilePath, JSON.stringify(data, null, 2));

            retorno = await importServices.importMedicamentos();

            res.status(200).send({
                message: 'Arquivo carregado e processo com sucesso!',
                dataFile: req.file.originalname,
                "return": retorno
            });

        } else {
            total = await importServices.importMateriais(filePath);

            return res.status(409).json({
                message: "Arquivo carregador e processado com sucesso!",
                dataFile: req.file.originalname,
                "return": total

            })
        }
    } catch (err) {
        res.status(501).json({
            Local: "importFileController()",
            Erro: err.message
        });
    }
}

async function insertData(req, res) {
    let { competencia } = req.body;

    try {
        const confirmProceduresResult = await billingProcedureModel.confirmProcedures(competencia);

        if (confirmProceduresResult.code === 200) {
            res.status(confirmProceduresResult.code).json({
                message: confirmProceduresResult.msg,
                data: `${confirmProceduresResult.qtd} registros atualizado da tabela ${confirmProceduresResult.codeTable}.`
            });
        } else {
            res.status(confirmProceduresResult.code).json({
                message: confirmProceduresResult.msg
            });
        }


    } catch (err) {
        res.status(500).json({
            Error: err.message,
            Local: 'insertDataController()'
        });
    };
};

async function deleteCompetence(req, res) {
    // 
};

async function deleteLastCompetence(req, res) {
    try {
        const { idTable } = req.params;

        const { competencia } = req.body;
        let competenceDeleted;

        if ((!competencia || competencia === null) && idTable) {
            console.log('Competencia nao informada e o codigo de tabela sim')

            competenceDeleted = await billingProcedureModel.deleteCompetenceId(idTable);

        } else if ((competencia || competencia != null) && idTable) {
            console.log('Dois parametros informados');

            competenceDeleted = await billingProcedureModel.deleteCompetenceIdComp({ idTable, competencia });

        } else {
            console.log('Todas competencias excluidas')
        }

        res.status(competenceDeleted.code).json({ message: competenceDeleted.msg });
    } catch (err) {
        res.status(500).json({ message: 'Erro: deleteLastCompetenceController' });
    };
};

async function getCompetence(req, res, type) {

    const idTable = req.body.idTable;

    if (!req.body.competence) {
        res.status(501).json('Competência não informada')
        return;
    }

    const comp = new Date(req.body.competence);

    try {

        let r;
        if (type === 'A') {
            r = await billingProcedureModel.getCompetenceAnalModel(idTable, comp);
        } else if (type === 'S') {
            r = await billingProcedureModel.getCompetenceSyntModel(idTable, comp)
        }

        res.status(r.code).json(r.msg)
    } catch (err) {
        res.status(500).json(err)
    }
}

export default {
    importFile,
    insertData,
    deleteCompetence,
    deleteLastCompetence,
    getCompetence
}