// src/controllers/orderController.js
import { getDbConnection } from "../config/db.js";
import { createOrder } from "../services/orderService.js";

export const handleOrder = async (req, res, next) => {
  try {
    const { name, phone, address, description, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Debe incluir al menos un producto en el pedido." });
    }

    const db = await getDbConnection();

    for (const item of items) {
      if (!item.product_id || item.quantity <= 0) {
        return res.status(400).json({ error: "Cada ítem debe tener un product_id válido y cantidad positiva." });
      }
      const [product] = await db.query("SELECT * FROM products WHERE id = ?", [item.product_id]);
      if (product.length === 0) return res.status(404).json({ error: `Producto con id ${item.product_id} no encontrado` });
    }

    if (!name || !phone || !address) return res.status(400).json({ error: "Todos los campos son obligatorios" });

    const orderId = await createOrder(db, { name, phone, address, description, items });
    res.json({ message: "Pedido registrado con éxito", orderId });
  } catch (err) {
    next(err);
  }
};
