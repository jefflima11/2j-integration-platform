import allEmployees from '../models/employeesModel.js';

async function employees(req, res) {
    try {
        const employees = await allEmployees();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar funcionários', error: error.message });
    };
};

export default {
    employees
}