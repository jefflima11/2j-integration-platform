import fs from 'fs';
import ExcelJS from 'exceljs';
import * as importCache from '../cache/importCache.js';
import * as billingModel from '../models/billingProceduresModel.js'

export async function importMateriais(filePath) {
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

    console.log('# Alterando os dados brutos.');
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
    };
    console.log("");

    console.log('# Filtrando valores zerados.');   
    const unpriceProcedures = data.filter(item => item.valor === 0);
    console.log("");

    console.log('# Filtrando dados sem simpro.');
    const withoutSimpro = data.filter(item => item.valor === 'N/A');
    console.log("");

    console.log('# Filtrando dados validos.');
    const validValues = data.filter(item => (
        item.valor != 0 && item.simpro != 'N/A')
    );
    console.log("");

    console.log('# Filtrando procedimentos nao registrados.');
    const unregistredProcedures = await billingModel.importProcedures(validValues);
    console.log("");

    console.log('# Inserindo em tabela de importacao.');
    console.log("");

    const dataAnalitics = ({
        "total: ": data.length,
        "sem preco: ": unpriceProcedures.length,
        "diferenca: ": data.length - unpriceProcedures.length,
        "sem brasindice/simpro: ": withoutSimpro.length,
        "valores validos: ": validValues.length,
        "procedimentos sem configuracao: ": unregistredProcedures.length
    })

    console.log('')
    console.log('##################################')
    console.log('#    Processamento finalizado    #');
    console.log('##################################')
    console.log('');

    return dataAnalitics;

};

export async function importMedicamentos() {

    try {
        const cache = importCache.get("planilha");

        let rawData
        console.log('')
        console.log('##################################');
        console.log('#     Processamento iniciado     #');
        console.log('#     Tabela de medicamentos     #')
        console.log('##################################');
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

        console.log('# Filtrando valores zerados.');
        const unpriceProcedures = data.filter(item => item.valor === 0);
        console.log('')
        
        console.log('# Filtrando dados sem brasindice.');
        const withoutBrasindice = data.filter(item => item.brasindice === 'N/A');
        console.log('')

        console.log('# Filtrando dados validos.');
        const validValues = data.filter(item => (item.valor != 0 && item.brasindice != 'N/A'));
        console.log('')
        
        console.log('# Filtrando procedimentos nao registrados.');
        const unregistredProcedures = await billingModel.validProcedures(validValues);
        console.log('')

        console.log('# Inserindo em tabela de importacao.');
        console.log("");
        
        const dataAnalitics = ({
            "total": data.length,
            "sem preco": unpriceProcedures.length,
            "diferenca": data.length - unpriceProcedures.length,
            "sem brasindice/simpro:": withoutBrasindice.length,
            "valores validos": validValues.length,
            "procedimentos nao configurados": unregistredProcedures.length
        });
        
        console.log('')
        console.log('##################################')
        console.log('#    Processamento finalizado    #');
        console.log('##################################')
        console.log('');

        return dataAnalitics;

    } catch (err) {
        return { processData: err };
    };
};