export async function getProducts(db) {
  const [rows] = await db.query("SELECT * FROM products");
  return rows;
}
