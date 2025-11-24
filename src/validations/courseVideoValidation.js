import Joi from "joi";

class CourseVideoValidation {
    create() {
        return Joi.object({
            title: Joi.string().required(),
            courseId: Joi.string().required().length(24), // kurs id si object id bolganligi uchun uzunligi 24
        });
    }

    update() {
        return Joi.object({
            title: Joi.string().optional(),
            video: Joi.optional(),
            courseId: Joi.string().optional().length(24), // kurs id si object id bolganligi uchun uzunligi 24
        });
    }
}

export default new CourseVideoValidation();
