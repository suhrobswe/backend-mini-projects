import { Router } from "express";
import controller from "../controllers/courseVideo.controller.js";
import { validate } from "../middlewares/validate.js";
import CourseVideoValidation from "../validations/courseVideoValidation.js";
import { uploadFile } from "../middlewares/file-upload.js";

const router = Router();

router
    .post(
        "/",
        uploadFile.single("video"),
        validate(CourseVideoValidation.create),
        controller.createCourseVideo
    )
    .get("/", controller.findAll)
    .get("/:id", controller.findById)
    .patch("/:id", validate(CourseVideoValidation.update), controller.update)
    .delete("/:id", controller.delete);

export default router;
