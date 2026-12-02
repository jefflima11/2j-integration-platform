import satisfactionSurveyModel from '../models/satisfactionSurveyModel.js';

async function returnInfoPatients(req, res) {
    const { atendimento } = req.params;

    try {
        const info = await satisfactionSurveyModel.patInf(parseInt(atendimento));

        if (!info) {
            return res.status(404).json({ message: 'Paciente não encontrado' });
        }

        res.status(200).json(info);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao retornar informações do paciente' });
    };
}

async function returnDischargedPatients(req, res) {

    try {
        const r = await satisfactionSurveyModel.infoDiscPat();

        res.status(r.code).json(
            r.msg
        )
    } catch (err) {
        res.status(500).json(
            'Erro no controlador'
        )
    }
}

export default {
    returnInfoPatients,
    returnDischargedPatients
}