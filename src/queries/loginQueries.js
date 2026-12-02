const login = `
    SELECT CD_USUARIO, PASSWORD, ROLE
             FROM DBAHUMS.USERS
             WHERE CD_USUARIO = :username
`;

export default {
    login
}