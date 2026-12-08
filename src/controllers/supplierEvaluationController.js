import * as supplierModel from '../models/supplierEvaluationModel.js'

export async function allSuppliers(req, res) {
    try {
        const r = await supplierModel.returnAllSuppliers();
    } catch(err) {
        res.status(err.code).json({
            message: err.message,
            local: err.local
        })
    }
};