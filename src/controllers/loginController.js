import * as loginModel from '../models/loginModel.js';

export async function returnLogin(req, res) {
    const { username, password } = req.body;

    try {
        const loggingIn = await loginModel.login(username, password);
        res.status(200).json(loggingIn);
    } catch (err) {
        res.status(401).json({ erro: err.message });
    };
};