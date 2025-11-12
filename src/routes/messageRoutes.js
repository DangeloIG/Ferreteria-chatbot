// src/routes/messageRoutes.js
import express from "express";
import { handleWebhook, verifyWebhook } from "../controllers/messengerController.js";

const router = express.Router();

// Ruta para verificación del webhook (GET)
router.get("/webhook", verifyWebhook);

// Ruta para manejar mensajes entrantes de Messenger (POST)
router.post("/webhook", handleWebhook);

export default router;
