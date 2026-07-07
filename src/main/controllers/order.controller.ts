import { db } from '../config/database'

export const orderController = {
  saveOrderOffline: async (order: any) => {
    try{
      const stmt = db.prepare('INSERT INTO offline_orders (id, cart_json, total_amount, created_at) VALUES (?, ?, ?, ?)')
      stmt.run(order.id, JSON.stringify(order.cart), order.total_amount, new Date().toISOString())
      return {success: true}
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }
    }
  },
  getAllOrdersOffline: async () => {
    try{
      const stmt = db.prepare('SELECT * FROM offline_orders')
      return {
        success: true,
        data: stmt.all()
      }
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }
    }
  },
  clearOrdersOffline: async () => {
    try{
      const stmt = db.prepare('DELETE FROM offline_orders')
      stmt.run()
      return {success: true}
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }
    }
  },
  deleteOrderOffline: async (orderId: string) => {
    try{
      const stmt = db.prepare('DELETE FROM offline_orders WHERE id = ?')
      stmt.run(orderId)
      return {success: true}
    }catch (error:any) {
      return {
        success: false,
      }
    }
  }
}
