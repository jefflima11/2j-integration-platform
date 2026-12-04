export const patientInformation = `
    select
    a.dt_atendimento,
    to_char(a.dt_alta, 'dd/mm/yyyy') dt_alta,
    a.cd_atendimento,
    decode(a.tp_atendimento, 'U', 'URGENCIA', 'E', 'EXTERNO', 'I', 'INTERNACAO', 'A', 'AMBULATORIAL') as tp_atendimento,
    p.nm_paciente,
    p.nr_ddd_celular,
    to_number(p.nr_celular) as nr_celular
from atendime a
    inner join paciente p
        on p.cd_paciente = a.cd_paciente
where
    p.cd_paciente = :cdPaciente
`;

export const dischargedPatients = `
    select
    to_char(a.dt_alta, 'DD-MM-YYYY') as data_alta,
    a.cd_atendimento as atendimento,
    p.nm_paciente as paciente,
    case a.tp_atendimento
        when 'I' then 'INTERNA¿¿O'
        when 'U' then 'URG¿NCIA'
    end as tipo_atendimento,
    o.ds_ori_ate as origem_atendimento,
    case
        when p.nr_ddd_celular is not null
        and p.nr_celular is not null
        then
            '55' ||
            p.nr_ddd_celular ||
            case
                when length(p.nr_celular) = 9
                then substr(p.nr_celular, 2)
                else p.nr_celular
            end
        else null
    end as celular

from atendime a
    inner join paciente p
      on p.cd_paciente = a.cd_paciente
    inner join ori_ate o
      on o.cd_ori_ate = a.cd_ori_ate

where a.dt_alta >= trunc(sysdate) - 120
and a.dt_alta < trunc(sysdate) + 1
and a.tp_atendimento in ('I', 'U')
and p.nm_paciente not like 'RN%'  
`