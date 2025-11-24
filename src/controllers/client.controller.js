import { BaseController } from "./base.controller.js";
import Client from "../models/client.model.js";
import { AppError } from "../error/AppError.js";
import crypto from "../utils/Crypto.js";
import token from "../utils/Token.js";
import { successResponse } from "../utils/success.res.js";
import { generateOtp } from "../utils/generator-otp.js";
import redis from "../utils/Redis.js";
import { sendOtpToMail } from "../utils/send-mail.js";
import config from "../config/index.js";

class ClientController extends BaseController {
    constructor() {
        super(Client, ["orders"]);
    }

    async signIn(req, res, next) {
        try {
            const { email, password } = req.body;

            let client = await Client.findOne({ email });

            if (!client) {
                client = await Client.create({
                    email,
                    isPasswordSet: false,
                });
            }

            if (!client.isPasswordSet) {
                const otp = generateOtp();
                await redis.setData(`otp:sign:${client._id}`, otp, 300);
                await sendOtpToMail(client.email, otp);

                return successResponse(res, {
                    message: "Kod yuborildi. Iltimos, uni tasdiqlang.",
                    step: "verify_otp",
                    clientId: client._id,
                });
            }

            const isMatchedPassword = await crypto.decrypt(
                password,
                client.hashedPassword
            );
            if (!isMatchedPassword) {
                throw new AppError("Email yoki parol noto'g'ri", 404);
            }

            const payload = {
                id: client._id,
                isActive: client.isActive,
            };

            const accessToken = token.generateAccessToken(payload);
            const refreshToken = token.generateRefreshToken(payload);
            token.writeToCookie(res, "refreshTokenAdmin", refreshToken, 60);

            return successResponse(res, {
                token: accessToken,
                data: client,
            });
        } catch (error) {
            next(error);
        }
    }

    async verifyOtpAndSetPassword(req, res, next) {
        try {
            const { clientId, otp, password, fullName, phoneNumber } = req.body;

            const client = await Client.findById(clientId);
            if (!client) {
                throw new AppError("Client topilmadi", 404);
            }

            const redisOtp = await redis.getData(`otp:sign:${clientId}`);
            if (!redisOtp || redisOtp !== otp) {
                throw new AppError("Kod noto'g'ri yoki muddati tugagan", 400);
            }

            client.hashedPassword = await crypto.encrypt(password);
            client.fullName = fullName;
            client.phoneNumber = phoneNumber;
            client.isPasswordSet = true;

            await client.save();
            await redis.deleteData(`otp:sign:${clientId}`);

            return successResponse(res, {
                message: "Parol muvaffaqiyatli o'rnatildi",
            });
        } catch (error) {
            next(error);
        }
    }

    async forgetPassword(req, res, next) {
        try {
            const { email } = req.body;
            const client = await Client.findOne({ email });
            if (!client) {
                throw new AppError("Email topilmadi", 404);
            }

            const otp = generateOtp();
            await redis.setData(`otp:forgot:${email}`, otp, 300);
            await sendOtpToMail(email, otp);

            return successResponse(res, {
                message: "Kod yuborildi. Iltimos, uni tasdiqlang.",
                step: "verify_otp_forgot",
            });
        } catch (error) {
            next(error);
        }
    }

    async confirmOTP(req, res, next) {
        try {
            const { email, otp } = req.body;
            const checkOTP = await redis.getData(`otp:forgot:${email}`);

            if (!checkOTP || checkOTP !== otp) {
                throw new AppError("Kod noto‘g‘ri yoki muddati tugagan", 400);
            }

            await redis.deleteData(`otp:forgot:${email}`);

            return successResponse(res, {
                message: "Kod tasdiqlandi",
                confirmPasswordUrl: config.CONFIRM_PASSWORD_URL,
                requestMethod: "PATCH",
                email,
            });
        } catch (error) {
            next(error);
        }
    }

    async confirmPassword(req, res, next) {
        try {
            const { email, newPassword } = req.body;
            const client = await Client.findOne({ email });

            if (!client) {
                throw new AppError("Email topilmadi", 404);
            }

            const hashedPassword = await crypto.encrypt(newPassword);
            client.hashedPassword = hashedPassword;
            await client.save();

            return successResponse(res, {
                message: "Parol yangilandi",
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new ClientController();
