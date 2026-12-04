export const returnAllEmployees = `
      select
    f.cd_func,
    f.nm_func
from
    dbamv.funcionario f
    inner join dbamv.func_espec fe on f.cd_func = fe.cd_func
where
    sn_ativo = 'S'
    and fe.cd_espec = 38
`;