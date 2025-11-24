import Joi from "joi";

class OrderValidation {
    create() {
        return Joi.object({
            clientId: Joi.string().required().length(24), // MongoDB ObjectId
            courseId: Joi.string().required().length(24),
            status: Joi.string()
                .valid("pending", "completed", "canceled")
                .optional(),
        });
    }
}

export default new OrderValidation();
