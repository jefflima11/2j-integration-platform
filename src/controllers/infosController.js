import * as infosModel from '../models/informationsModel.js';

export async function infs(req, res) {
    try {
        const infos = await infosModel.allInfos();
        res.status(200).json({
            empresa: infos,
            user_logged: req.user.user
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erro ao buscar informações',
            error: error.message
        });
    };
};