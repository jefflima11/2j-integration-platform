export const verifyImpBra = `
    select * from vw_verificia_imp_bra
`;

export const verifyImpSimpro = `
    select * from vw_verifica_simpro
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

export const consultConfirmMed = `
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

export const consultConfirmMat = `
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

export const confirmProcedures = `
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

export const verifyValid = `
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