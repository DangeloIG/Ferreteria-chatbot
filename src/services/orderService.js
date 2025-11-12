import { insertOrder } from "../models/orderModel.js";

export async function createOrder(db, order) {
  const orderId = await insertOrder(db, order);
  return orderId;
}
