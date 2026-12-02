import infsModel from '../models/informationsModel.js';

async function infs(req, res) {
    try {
        const infs = await infsModel.allInfs();
        res.status(200).json({
            empresa: infs,
            user_logged: req.user.user
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erro ao buscar informações',
            error: error.message
        });
    };
};

export default {
    infs
}