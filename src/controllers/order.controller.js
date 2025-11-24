import { BaseController } from "./base.controller.js";
import Order from "../models/order.model.js";
import Client from "../models/client.model.js";
import Course from "../models/course.model.js";
import { successResponse } from "../utils/success.res.js";

class OrderController extends BaseController {
    constructor() {
        super(Order, ["clientId", "courseId"]);
    }

    async createOrder(req, res, next) {
        try {
            const { clientId, courseId } = req.body;
            await BaseController.checkById(Client, clientId);
            await BaseController.checkById(Course, courseId);
            const order = await Order.create(req.body);
            return successResponse(res, order, "success", 201);
        } catch (error) {
            next(error);
        }
    }
}

export default new OrderController();
