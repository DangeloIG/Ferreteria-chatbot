// src/routes/messengerRoutes.js
import express from "express";
import { verifyWebhook, handleWebhook } from "../controllers/messengerController.js";

const router = express.Router();

// GET para verificación inicial de Facebook
router.get("/webhook", verifyWebhook);

// POST para recibir eventos de Messenger
router.post("/webhook", handleWebhook);

export default router;
