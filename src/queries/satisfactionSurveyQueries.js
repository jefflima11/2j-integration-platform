export const patientInformation = `
    select * from twojsystem.vw_informacoes_paciente where cd_paciente = :cdPaciente
`;

export const dischargedPatients = `
    select * from twojsystem.vw_pacientes_de_alta
`