export async function insertOrder(db, order) {
  const { name, phone, address, description, items } = order; // items = [{ product_id, quantity }]
  if (!items || items.length === 0) throw new Error("No se proporcionaron productos");

    // Validar que cada item tenga quantity > 0
  for (const item of items) {
    if (!item.product_id || !item.quantity || item.quantity <= 0) {
      throw new Error(`Item inválido: ${JSON.stringify(item)}`);
    }
  }

  // Obtener precios de productos
  const productIds = items.map(item => item.product_id);
  const [products] = await db.query(
    `SELECT id, price FROM products WHERE id IN (${productIds.join(",")})`
  );

  let total = 0;
  items.forEach(item => {
    const product = products.find(p => p.id === item.product_id);
    if (!product) throw new Error(`Producto con id ${item.product_id} no encontrado`);
    total += product.price * item.quantity;
  });

  const [result] = await db.query(
    "INSERT INTO orders (user_name, phone, address, description, total, status) VALUES (?, ?, ?, ?, ?, ?)",
    [name, phone, address, description, total, "Pendiente"]
  );

  return result.insertId;
}
