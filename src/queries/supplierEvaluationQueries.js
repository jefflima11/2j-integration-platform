export const allSuppliers = `
    select * from twojsystem.vw_fornecedor
`;

export const verifyObjects = `
    select
        owner,
        object_name,
        object_type,
        created,
        status
        
    from 
        all_objects
    where 
        owner = 'TWOJSYSTEM'
        and object_type <> 'INDEX'
    order by
        object_type
`;

export const nextValAvaliaFornec = `
    select twojsystem.seq_avalia_fornec.nextval from dual
`;

export const insertSupplierEvaluation = `
    begin
        twojsystem.sp_insert_avalia_fornec(
            pCdNextVal => :nextVal,
            pcdfornecedor => :cdForn,
            pdtini => :dtIni,
            pdtfim => :dtFim,
            ptpnf => :tp_nf,
            pcdcateg => :categ,
            pcdcrit => :crit,
            psnconc => :conc,
            pdsobs => :obs,
            pcdusu => :usu,
            pmsgretorno => :msgRetorno,
            pcodeerr => :codeErr
        );
    end;
`;

export const insertQuestionnaire = `
    insert into twojsystem.quest_avalia(
        cd_quest_avalia,
        cd_avalia_fornec,
        cd_questao,
        nr_resposta_avalia
    ) values (
        twojsystem.seq_quest_avalia.nextval,
        :nextVal,
        :questoes,
        :resposta
    )
`;

