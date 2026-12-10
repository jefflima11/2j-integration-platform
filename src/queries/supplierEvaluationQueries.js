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

export const insertSupplierEvaluation = `
    insert into twojsystem.avalia_fornec (
        cd_avalia_fornec,
        dt_ini_ava,
        dt_fim_ava,
        tp_nf,
        cd_categoria,
        cd_criticidade,
        sn_conclusao,
        ds_observacao,
        cd_usuario_registro,
        dt_registro,
        cd_usuario_atualiza,
        dt_atualiza_registro
    ) values (
        twojsystem.seq_avalia_fornec.nextval,
        :dtIni,
        :dtFim,
        :tp_nf,
        :categ,
        :crit,
        :conc,
        :obs,
        :user,
        sysdate,
        null,
        null
    )
`;