import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { login, logout, getMe } from "../controllers/auth.controller.js";

const authRouter = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        error: {
            code: "TOO_MANY_REQUESTS",
            message: "Too many login attempts. Try again later.",
        },
    },
});

authRouter.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");

    next();
});

authRouter.post("/login", loginLimiter, login);

authRouter.get("/me", getMe);

authRouter.post("/logout", logout);

export { authRouter };
