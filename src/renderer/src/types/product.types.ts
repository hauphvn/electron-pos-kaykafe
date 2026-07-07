// src/renderer/src/types/product.types.ts

export interface Product {
  id: number
  categoryId: number
  categorySlug: string
  isNoDiscounted: boolean
  name: string
  description: string | null
  priceS: number
  priceM: number
  imageUrl: string | null
  status: boolean
  discountPercent: number | null
  startedAt: string | null
  endedAt: string | null
}

// Kiểu dữ liệu bổ trợ cho Cart Item (Giỏ hàng)
export interface CartItem {
  product: Product
  quantity: number
  selectedPrice: number // Để POS biết đang tính theo giá S hay M (thực tế POS F&B cần cái này)
}
