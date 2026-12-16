export const allSuppliers = `
    select * from twojsystem.vw_fornecedor
`;

export const allQuestions = `
    select
        cd_questao,
        ds_questao,
        sn_ativa
    from
        twojsystem.questao
    where
        sn_ativa = 'S'
`;

export const allSuppliersEvaluations = `
    select 
        cd_avalia_fornec id_avaliacao,
        dt_ini_ava,
        dt_fim_ava,
        decode(tp_nf, 'P', 'PRODUTO', 'S', 'SERVICO', tp_nf) tipo_nf,
        ds_categoria categoria,
        decode(cd_criticidade, 1, 'CRITICO', 2, 'NAO CRITICO') criticidade,
        decode(sn_conclusao, 'S', 'SIM', 'N', 'NAO', sn_conclusao) conclusao,
        af.ds_observacao observacao,
        f.cd_fornecedor id_fornecedor,
        f.nm_fornecedor nome_fornecedor
    from
        twojsystem.avalia_fornec af
        inner join twojsystem.categoria c
            on af.cd_categoria = c.cd_categoria
        inner join dbamv.fornecedor f
            on af.cd_fornecedor = f.cd_fornecedor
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

export const updateEvaluation = `
    update twojsystem.avalia_fornec
    set sn_conclusao = :conc,
        dt_atualiza_registro = sysdate,
        cd_usuario_atualiza = :usu
    where cd_avalia_fornec = :forn
`;

export const allCategories = `
    select * from twojsystem.categoria
`;

export const reportGeneral = `
    select  cd_avalia_fornec,
        dt_ini_ava,
        dt_fim_ava,
        decode(tp_nf, 'P', 'PRODUTO', 'S', 'SERVICO', tp_nf) tp_nf,
        c.ds_categoria,
        decode(cd_criticidade, 1, 'CRITICO', 2, 'NAO CRITICO') criticidade,
        decode(sn_conclusao, 'S', 'SIM', 'N', 'NAO') sn_conclusao,
        f.nm_fornecedor,
        s.nm_setor
        
    from    twojsystem.avalia_fornec af
            inner join twojsystem.categoria c
                on af.cd_categoria = c.cd_categoria
            inner join dbamv.fornecedor f
                on af.cd_fornecedor = f.cd_fornecedor
            inner join dbamv.setor s
                on f.cd_setor = s.cd_setor
    where   af.dt_ini_ava >= to_date('010126','ddmmyy')
    and   af.dt_fim_ava <= to_date('311226','ddmmyy')
    and   af.tp_nf in ('P','S')
    and   af.cd_categoria in (2)
`;

export const allCompanies = `
    select  cd_multi_empresa,
            ds_multi_empresa
    from    dbamv.multi_empresas
    where   sn_ativo = 'S'
    order by 1
`;

export const allSectors = `
    select  *
    from    dbamv.setor s
    where   s.sn_ativo = 'S'
    and   s.cd_multi_empresa in (1)
    and   s.nm_setor not like '%INATIVO%'
`;

export const allAccountsPayable = `
    select  cd_con_pag,
            cp.nr_documento,
            cp.dt_lancamento,
            f.nm_fornecedor,
            s.nm_setor
    from    dbamv.con_pag cp
            inner join dbamv.fornecedor f
            on cp.cd_fornecedor = f.cd_fornecedor
            inner join dbamv.setor s
            on f.cd_setor = s.cd_setor
    where   cp.dt_lancamento >= to_date('010126','ddmmyy')
        and cp.dt_lancamento <= to_date('020126','ddmmyy')
`;