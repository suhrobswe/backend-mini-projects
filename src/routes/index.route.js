import { Router } from "express";
import { pageError } from "../error/page-not-found.js";
import adminRouter from "./admin.route.js";
import ownerCourseRouter from "./ownerCourse.route.js";
import categoryRouter from "./category.route.js";
import courseRouter from "./course.route.js";
import courseVideoRouter from "./courseVideo.route.js";
import clientRouter from "./client.route.js";
import orderRouter from "./order.route.js";

const router = Router();

router
    .use("/admin", adminRouter)
    .use("/owner-course", ownerCourseRouter)
    .use("/category", categoryRouter)
    .use("/course", courseRouter)
    .use("/video", courseVideoRouter)
    .use("/client", clientRouter)
    .use("/order", orderRouter)

    .use(pageError);

export default router;
