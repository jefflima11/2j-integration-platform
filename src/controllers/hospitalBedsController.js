import hospitalBedsModel from '../models/hospitalBedsModel.js';

async function allHospitalBedsStatus(req, res) {
    try {
        const allStatus = await hospitalBedsModel.allHospitalBedsStatusModel();
        res.status(200).json(allStatus);
    } catch (error) {
        res.status(500).json(
            {
                message: 'Internal server Error',
                local: 'allHospitalBedsStatusController'
            }
        );
    }
}

async function hospitalBedsStatus(req, res) {
    try {
        const status = await hospitalBedsModel.hospitalBedsStatusModel();
        res.status(200).json(status);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    };
};

async function cleaningRequest(req, res) {
    try {
        const cleaningRequests = await hospitalBedsModel.cleaningRequestModel();
        res.status(200).json({ cleaningRequests });
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    };
};

async function waitingConfirmation(req, res) {

    try {
        const waitingConfirmations = await hospitalBedsModel.waitingConfirmationModel();
        if (!waitingConfirmations) {
            res.status(200).json({ message: 'Não há solicitações aguardando confirmação' });
        };
        res.status(200).json({ waitingConfirmations, user_logged: req.user.user });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar solicitações em pós-higienização' });
    };
};

async function updateCleanRequest(req, res) {
    const { request } = req.params;
    const { user } = req.user;

    try {
        const updateCleaningRequest = await hospitalBedsModel.updateCleanRequestModel(request, user);

        if (updateCleaningRequest === 'Solicitação não encontrada') {
            return res.status(404).json({ message: updateCleaningRequest });
        } else {
            return res.status(200).json({ updateCleaningRequest });
        }
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    };
};

async function confirmCleanRequest(req, res) {
    const { request } = req.params;

    const { employee, observation } = req.body;

    const { user } = req.user;

    try {
        const confirmCleaningRequest = await hospitalBedsModel.confirmCleanRequestModel(request, employee, observation, user);
        res.status(200).json({ confirmCleaningRequest });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    };
};

async function refuseCleanRequest(req, res) {
    const { request } = req.params;

    try {
        const refuseCleaningRequest = await hospitalBedsModel.refuseCleanRequestModel(request);
        res.status(200).json({ refuseCleaningRequest });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    };
};

async function checkListForm(req, res) {

    try {
        const { dados } = req.body;

        if (!dados) {
            return res.status(400).json({
                message: "dados não enviados"
            });
        }

        const parsed = JSON.parse(dados);

        const result = await hospitalBedsModel.checkListFormModel(parsed, req.file);

        return res.status(200).json(result);
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
}

async function verifyCheckout(req, res) {

    try {
        const cdLeito = req.params;

        if (!cdLeito) {
            return res.status(400).json({
                message: "Leito não informado"
            });
        }

        const result = await hospitalBedsModel.verifyCheckoutModel(cdLeito);

        if (result.code === 501) {
            return res.status(501).json({
                message: result.message
            });
        } else {
            return res.status(200).json(result);
        }

    } catch (err) {
        res.status(500).json({
            "Verify Checkout error: ": err.message
        });
    };
}

export default {
    allHospitalBedsStatus,
    hospitalBedsStatus,
    cleaningRequest,
    waitingConfirmation,
    updateCleanRequest,
    confirmCleanRequest,
    refuseCleanRequest,
    checkListForm,
    verifyCheckout
}