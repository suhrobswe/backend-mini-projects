import Joi from "joi";

class OwnerCourseValidation {
    static passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    static phoneNumberRegex = /^\+?[1-9]\d{7,14}$/;

    create() {
        return Joi.object({
            email: Joi.string().email().required(),
            phoneNumber: Joi.string()
                .required()
                .pattern(OwnerCourseValidation.phoneNumberRegex),
            fullName: Joi.string().min(2).required(),
            isActive: Joi.boolean().optional(),
            password: Joi.string()
                .required()
                .pattern(OwnerCourseValidation.passwordRegex),
            wallet: Joi.number().min(0),
            description: Joi.string().required(),
        });
    }

    update() {
        return Joi.object({
            email: Joi.string().email().optional(),
            phoneNumber: Joi.string()
                .optional()
                .pattern(OwnerCourseValidation.phoneNumberRegex),
            fullName: Joi.string().min(2).optional(),
            isActive: Joi.boolean().optional(),
            password: Joi.string()
                .optional()
                .pattern(OwnerCourseValidation.passwordRegex),
            wallet: Joi.number().min(0),
            description: Joi.string().optional(),
        });
    }
}

export default new OwnerCourseValidation();
