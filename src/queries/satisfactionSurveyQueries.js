const patientInformation = `
    select * from twojsystem.vw_info_pac 
    where cd_atendimento = :atend
`;

const dischargedPatients = `
    select * from twojsystem.vw_pac_com_alt    
`
export default {
    patientInformation,
    dischargedPatients
}