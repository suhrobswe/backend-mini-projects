import Joi from "joi";

class ClientValidation {
    create() {
        return Joi.object({
            email: Joi.string().email().required(),
            phoneNumber: Joi.string().required(),
            fullName: Joi.string().required().min(3),
            hashedPassword: Joi.string().required().min(6),
            isActive: Joi.boolean().optional(),
            wallet: Joi.number().integer().min(0).optional(),
        });
    }
}

export default new ClientValidation();
