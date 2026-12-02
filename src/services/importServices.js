
import fs from 'fs';
import { importCache } from '../cache/importCache.js';
import ExcelJS from 'exceljs';
import billingProcedureModel from '../models/billingProceduresModel.js'

async function importMateriais(filePath) {
    const workbookReader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
        worksheets: 'emit',
        sharedStrings: 'cache',
        hyperlinks: 'ignore',
        styles: 'ignore'
    });

    let headers = [];
    let total = 0;
    const registro = {};
    const data = [];

    console.log('')
    console.log('##################################')
    console.log('#    Processamento iniciado      #');
    console.log('##################################')
    console.log('')

    for await (const worksheetReader of workbookReader) {
        for await (const row of worksheetReader) {

            const values = row.values;

            if (row.number === 1) {
                headers = values;
                continue;
            }


            headers.forEach((header, index) => {
                if (header) {
                    registro[header] = values[index] ?? '';
                }
            });

            total++;

            registro.tuss = registro["Código"];
            registro.valor = registro["Valor Máximo Intercâmbio Nacional"];
            registro.tiss = registro["TISS Código do Material"];
            registro.simpro = registro["Cod Simpro"];

            const colunasParaManter = ["tuss", "valor", "tiss", "simpro"];

            Object.keys(registro).forEach(coluna => {
                if (!colunasParaManter.includes(coluna)) {
                    delete registro[coluna];
                }
            })

            registro.valor = Number(
                String(registro.valor).replace(",", ".")
            );


            data.push({
                tuss: registro.tuss,
                valor: registro.valor,
                tiss: registro.tiss,
                simpro: registro.simpro
            })

        }
    }

    const zeroValues = data.filter(item => item.valor === 0);

    const withoutSimpro = data.filter(item => item.valor === 'N/A');

    const preValidValues = data.filter(item => (
        item.valor != 0 && item.simpro != 'N/A')
    );

    const unconfiguredProcedures = await billingProcedureModel.importProcedures(preValidValues);

    const dataAnalitics = ({
        "Totais: ": data.length,
        "Zerados: ": zeroValues.length,
        "Diferenca: ": data.length - zeroValues.length,
        "Sem Brasindice: ": withoutSimpro.length,
        "Valores Pré-Validos: ": preValidValues.length,
        "Procedimentos sem configuracao: ": unconfiguredProcedures.length
    })

    console.log('')
    console.log('##################################')
    console.log('#    Processamento finalizado    #');
    console.log('##################################')
    console.log('');

    return dataAnalitics;
};

async function importMedicamentos() {

    try {
        const cache = importCache.get("planilha");

        let rawData
        console.log('')
        console.log('##################################')
        console.log('#    Processamento iniciado      #');
        console.log('##################################')
        console.log('')

        try {
            rawData = fs.readFileSync(`temp/${cache.originalname}(dados processados).json`, 'utf-8');
        } catch (err) {
            throw new Error(`Erro ao tentar ler 'temp/${cache.originalname}(dados processados).json': ${err}`);
        };

        const data = JSON.parse(rawData);

        console.log('# Alterando os dados brutos.');
        data.forEach(item => {
            item.tiss = item["Código"];
            item.valor = item["Preço Máximo Intercâmbio Nacional"];
            item.brasindice = item["Cod TISS Brasindice"];


            const colunasParaManter = ["tiss", "valor", "brasindice"];

            Object.keys(item).forEach(coluna => {
                if (!colunasParaManter.includes(coluna)) {
                    delete item[coluna];
                }
            });

            if (item.brasindice == 'NAO POSSUI BRASINDICE') {
                item.brasindice = 'N/A';
            }

            item.valor = Number(String(item.valor).replace(",", "."));

        });
        console.log("");

        console.log('# Filtrando dados zerados.');
        const valoresZero = data.filter(item => item.valor === 0);
        console.log('')
        console.log('# Filtrando dados sem Brasindice.');
        const semBrasindice = data.filter(item => item.brasindice === 'N/A');
        console.log('')
        console.log('# Filtrando dados válidos.');
        const preValidValues = data.filter(item => (item.valor != 0 && item.brasindice != 'N/A'));
        console.log('')
        console.log('# Inserindo em tabela de importacao.');
        const unconfiguredProcedures = await billingProcedureModel.validProcedures(preValidValues);
        console.log('')
        console.log('# Dados filtrados com sucesso.');
        console.log('');

        console.log({
            SemBrasindice: semBrasindice.length,
            zerados: valoresZero.length,
            semConfiguracao: unconfiguredProcedures.rows.length,
            validos: preValidValues.length
        });

        console.log('')
        console.log('##################################')
        console.log('#    Processamento finalizado    #');
        console.log('##################################')
        console.log('');

        return ({
            SemBrasindice: semBrasindice.length,
            zerados: valoresZero.length,
            semDePara: unconfiguredProcedures.rows.length,
            validos: preValidValues.length
        });

    } catch (err) {
        return { processData: err };
    };
};

export default {
    importMedicamentos,
    importMateriais
}