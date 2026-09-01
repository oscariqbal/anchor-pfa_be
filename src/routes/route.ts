import { Router } from "express";

import authMiddleware from "../middlewares/auth";

import { test } from "../test";
import * as authController from "../features/auth/auth.controller";
import * as walletController from "../features/wallet/wallet.controller";
import * as transactionController from "../features/transaction/transaction.controller"

const router = Router();

// ======== PUBLIC =======
router.get("/test", test);

// auth
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);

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
router.get("/transactions/summary", authMiddleware, transactionController.getSummary)
router.get("/transactions/:id", authMiddleware, transactionController.getTransaction)
router.get("/transactions", authMiddleware, transactionController.getTransactions)

export default router;