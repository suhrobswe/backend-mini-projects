import { Router } from "express";
import controller from "../controllers/client.controller.js";

const router = Router();

router
    .post("/signin", controller.signIn)
    .post("/set-password", controller.verifyOtpAndSetPassword)
    .patch("/forget-password", controller.forgetPassword)
    .patch("/confirm-otp", controller.confirmOTP)
    .patch("/confirm-password", controller.confirmPassword)
    .get("/", controller.findAll)
    .get("/:id", controller.findById)
    .patch("/:id", controller.update)
    .delete("/:id", controller.delete);

export default router;
