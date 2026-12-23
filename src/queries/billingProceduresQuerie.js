export const verifyImpBra = `
    select * from vw_verificia_imp_bra
`;

export const verifyImpSimpro = `
    select * from vw_verifica_simpro
`;

export const consultConfirmMed = `
    select * from twojsystem.vw_confirmacao_medicamentos
`;

export const consultConfirmMat = `
    select * from twojsystem.vw_confirmacao_materiais
`;

export const verifyValid = `
    select  twojsystem.fn_verifica_competencia( :tab_fat,:data) from dual
`;

export const insertImport = `
    begin
        twojsystem.sp_insert_import(
            tiss => :tiss,
            tuss => :tuss,
            honorario => 0,
            operacional => 0,
            total => :valor,
            usuario => user
        );
    end;
`;

export const confirmProcedures = `
    begin
        twojsystem.sp_insert_procedimentos (
            tabFat => :codeTable,
            proFat => :pro_fat,
            vigencia => :comp,
            honorario => 0,
            operacional => 0,
            total => :new_value,
            ativo => 'S',
            usuario => user
        );
    end;
`;