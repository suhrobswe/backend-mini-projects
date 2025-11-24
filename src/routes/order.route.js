import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import OrderValidadtion from "../validations/orderValidation.js";
import controller from "../controllers/order.controller.js";

const router = Router();

router
    .post("/", validate(OrderValidadtion.create), controller.createOrder)
    .get("/", controller.findAll)
    .get("/:id", controller.findById)
    .patch("/:id", controller.update)
    .delete("/:id", controller.delete);

export default router;
