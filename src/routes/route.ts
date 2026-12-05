import { Router } from "express";

import authMiddleware from "../middlewares/auth";

import { health } from "../health";
import * as authController from "../features/auth/auth.controller";
import * as walletController from "../features/wallet/wallet.controller";
import * as transactionController from "../features/transaction/transaction.controller"
import rateLimit from "express-rate-limit"
import { errorResponse } from "../response/response";

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: errorResponse("Too many attempts, please try again later", {}),
});


// ======== PUBLIC =======
// health
router.get("/health", health);

// auth
router.post("/auth/register", authLimiter, authController.register);
router.post("/auth/login", authLimiter, authController.login);

// ======== PROTECTED =======
// auth
router.get("/auth/me", authMiddleware, authController.getCurrentUser);
router.post("/auth/logout", authMiddleware, authController.logout);

// wallet
router.post("/wallets", authMiddleware, walletController.create)
router.patch("/wallets/:id", authMiddleware, walletController.update)
router.delete("/wallets/:id", authMiddleware, walletController.remove)
router.get("/wallets/:id", authMiddleware, walletController.getWallet)
router.get("/wallets", authMiddleware, walletController.getWallets)

// transaction
router.post("/transactions", authMiddleware, transactionController.create)
router.patch("/transactions/:id", authMiddleware, transactionController.update)
router.delete("/transactions/:id", authMiddleware, transactionController.remove)
router.get("/transactions", authMiddleware, transactionController.getTransactions)
router.get("/transactions/summary", authMiddleware, transactionController.getSummary)
router.get("/transactions/:id", authMiddleware, transactionController.getTransaction)

export default router;