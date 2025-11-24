import { BaseController } from "./base.controller.js";
import Course from "../models/course.model.js";
import { successResponse } from "../utils/success.res.js";
import Category from "../models/category.model.js";
import Owner from "../models/ownerCourse.model.js";

class CourseController extends BaseController {
    constructor() {
        super(Course, ["videos", "ownerId", "categoryId"]);
    }

    async createCourse(req, res, next) {
        try {
            const { ownerId, categoryId } = req.body;

            await BaseController.checkById(Category, ownerId);
            await BaseController.checkById(Owner, categoryId);

            const course = await Course.create({
                ...req.body,
                image: req?.file?.filename ?? "",
            });

            return successResponse(res, course, "success", 201);
        } catch (error) {
            next(error);
        }
    }
}

export default new CourseController();
