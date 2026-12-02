const verifyImpBra = `
    with de_para as (
    select
        cd_tiss,
        dt_vigencia,
        vl_total
    from
        dbahums.de_para_hums
    ),

    brasindice as (
    select
        vp.cd_tab_fat,
        pf.ds_pro_fat,
        vp.cd_pro_fat cd_pro_fat_valor,
        ip.cd_pro_fat cd_pro_fat_brasindice,
        cd_tuss,
        cd_tiss
    from
        dbamv.imp_bra ip
        left join dbamv.val_pro vp
        on ip.cd_pro_fat = vp.cd_pro_fat
            and ip.cd_tab_fat = vp.cd_tab_fat
        inner join dbamv.pro_fat pf
        on vp.cd_pro_fat = pf.cd_pro_fat
    where
        vp.cd_tab_fat = 1
        and (ip.cd_tuss is null or ip.cd_tiss is null)
    group by
        vp.cd_tab_fat,
        vp.cd_pro_fat,
        cd_tuss,
        cd_tiss,
        ip.cd_pro_fat,
        pf.ds_pro_fat
    )

    select
    dp.cd_tiss,
    dp.dt_vigencia,
    b.cd_tab_fat,
    b.cd_pro_fat_valor,
    ds_pro_fat
    from
    de_para dp
    full outer join brasindice b
        on dp.cd_tiss = b.cd_tuss
    where
    dp.cd_tiss is null
`;

const verifyImpSimpro = `
    with de_para as (
    select
        cd_tuss,
        dt_vigencia,
        vl_total
    from
        dbahums.de_para_hums
    ),

    simpro as (
    select
      vp.cd_tab_fat,
      pf.ds_pro_fat,
      vp.cd_pro_fat cd_pro_fat_valor,
      i.cd_pro_fat cd_pro_fat_simpro,
      cd_tuss,
      cd_simpro
    from
        dbamv.imp_simpro i
        left join val_pro vp
          on i.cd_pro_fat = vp.cd_pro_fat
            and i.cd_tab_fat = vp.cd_tab_fat
        inner join dbamv.pro_fat pf
          on vp.cd_pro_fat = pf.cd_pro_fat
    where
        vp.cd_tab_fat = 50
        and (i.cd_tuss is null or i.cd_simpro is null)
    group by
        vp.cd_tab_fat,
        vp.cd_pro_fat,
        cd_tuss,
        cd_simpro,
        i.cd_pro_fat,
        pf.ds_pro_fat
    )

    select
    dp.cd_tuss,
    dp.dt_vigencia,
    s.cd_tab_fat,
    s.cd_pro_fat_valor,
    ds_pro_fat
    from
    de_para dp
    full outer join simpro s
        on dp.cd_tuss = s.cd_tuss
    where
    dp.cd_tuss is null
`;

const insertImport = `
    insert into twojsystem.imp_pro (
        cd_tiss, 
        cd_tuss,
        dt_vigencia, 
        vl_honorario, 
        vl_operacional, 
        vl_total, 
        nm_usuario
    ) values (
        :tuss,
        sysdate,
        0,
        0,
        :valor,
        'S',
        user
    )
`;

const consultConfirmMed = `
    select
        dp.cd_tiss,
        ib.cd_pro_fat,
        dp.vl_total new_value,
        vp_ult.dt_vigencia old_date,
        vp_ult.vl_total old_value
    from
        dbahums.de_para_hums dp
        inner join dbamv.imp_bra ib on dp.cd_tiss = ib.cd_tuss
        inner join (
            select
                dt_vigencia,
                cd_pro_fat,
                vl_total
            from (
                select
                dt_vigencia,
                cd_pro_fat,
                vl_total,
                row_number() over (partition by cd_pro_fat order by dt_vigencia desc) rn
                from
                dbamv.val_pro vp
                where
                cd_tab_fat = 1)
            where
                rn = 1) vp_ult on ib.cd_pro_fat = vp_ult.cd_pro_fat
    where
        ib.cd_tab_fat = 1
`;

const consultConfirmMat = `
    with last_value as (
        select
        dt_vigencia,
        cd_pro_fat,
        vl_total
        from (
        select
            dt_vigencia,
            cd_pro_fat,
            vl_total,
            row_number() over (partition by cd_pro_fat order by dt_vigencia desc) rn
        from
            dbamv.val_pro vp
        where
            cd_tab_fat = 50
        )
        where
        rn = 1         
    )

    select
    dp.cd_tuss,
    i.cd_pro_fat,
    dp.vl_total new_value,
    lv.vl_total old_value,
    lv.dt_vigencia old_date
    from
        dbahums.de_para_hums dp
        inner join dbamv.imp_simpro i
        on dp.cd_tuss = i.cd_tuss
        inner join last_value lv
        on i.cd_pro_fat = lv.cd_pro_fat
    group by 
      dp.cd_tuss,
      i.cd_pro_fat,
      lv.vl_total,
      dp.vl_total,
      lv.dt_vigencia
`;

const confirmProcedures = `
    INSERT INTO DBAMV.VAL_PRO(
        CD_TAB_FAT,
        CD_PRO_FAT,
        DT_VIGENCIA,
        VL_HONORARIO,
        VL_OPERACIONAL,
        VL_TOTAL,
        SN_ATIVO,
        NM_USUARIO
    ) VALUES (
        :codeTable,
        :pro_fat,
        :comp,
        0,
        0,
        :new_value,
        'S',
        USER
    )
`;

const verifyValid = `
    select
        1
    from
        dbamv.val_pro
    where
        trunc(dt_vigencia) = :data
        and cd_tab_fat = :tab_fat
    group by
        1
`;

export default {
    verifyImpBra,
    verifyImpSimpro,
    verifyValid,
    insertImport,
    consultConfirmMed,
    consultConfirmMat,
    confirmProcedures
}