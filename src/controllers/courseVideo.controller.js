import { BaseController } from "./base.controller.js";
import CourseVideo from "../models/courseVideo.model.js";
import { successResponse } from "../utils/success.res.js";
import Course from "../models/course.model.js";
import { AppError } from "../error/AppError.js";

class CourseVideoController extends BaseController {
    constructor() {
        super(CourseVideo, ["courseId"]);
    }

    async createCourseVideo(req, res, next) {
        try {
            const { courseId } = req.body;
            await BaseController.checkById(Course, courseId);
            if (!req.file) {
                throw new AppError("Video file is required", 400);
            }
            const courseVideo = await CourseVideo.create({
                ...req.body,
                video: req?.file?.filename ?? "",
            });
            return successResponse(res, courseVideo, "Success", 201);
        } catch (error) {
            next(error);
        }
    }
}

export default new CourseVideoController();
