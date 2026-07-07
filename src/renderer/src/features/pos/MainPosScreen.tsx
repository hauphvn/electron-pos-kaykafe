// src/renderer/src/components/MainPosScreen.tsx
import { JSX, useEffect, useState } from 'react'
import { Product } from '@renderer/types/product.types'
import { Category } from '@renderer/types/category.types'

interface CartItem {
  product: Product
  quantity: number
  selectedPrice: number // Lưu mức giá đang chọn (priceS hoặc priceM) để tính toán chính xác
}

interface MainPosScreenProps {
  user: string
  onLogout: () => void
}

export function MainPosScreen({ user, onLogout }: MainPosScreenProps): JSX.Element {
  const [cart, setCart] = useState<CartItem[]>([])

  // Đổi các state sang dùng Type thực tế từ .NET Server
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  // 1. Giai đoạn mở màn hình: Gọi API lấy toàn bộ danh mục thực tế
  useEffect(() => {
    // posApi.getCategories().then((res) => {
    //   console.log('API getCategories response:', res)
    //   if (res.success && res.data.length > 0) {
    //     setCategories(res.data)
    //     setSelectedCatId(res.data[0].id) // Set id danh mục đầu tiên thu được làm mặc định
    //   }
    // })

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    window.api.fetchCategoriesFromMain().then((res) => {
      if(res && res.success && res.data && res.data.length > 0) setCategories(
        res.data.map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          image: cat.image
        }))
      )
      setSelectedCatId(res.data[0].id)
    });
  }, [])

  // 2. Giai đoạn đổi danh mục: Tự động trigger gọi API lấy danh sách sản phẩm tương ứng
  useEffect(() => {
    if (selectedCatId !== null) {
      setTimeout(() => {
        setLoading(true)
      },0)
      // posApi.getProductsByCategory(selectedCatId).then((res) => {
      //   if (res.success) {
      //     setProducts(res.data)
      //   }
      //   setLoading(false)
      // })
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      window.api.fetchProductsByCategoryFromMain(selectedCatId).then((res: any) => {
        if (res && res.success && res.data)
          setProducts(
            res.data.map((p: any) => ({
              id: p.id,
              name: p.name,
              priceS: p.priceS,
              priceM: p.priceM,
              categoryId: p.categoryId,
              status: p.status
            }))
          )
        setLoading(false)
      })
    }
  }, [selectedCatId])

  // Tính tổng tiền dựa trên số lượng nhân với mức giá đã chọn khi bỏ vào giỏ
  const totalAmount = cart.reduce((sum, item) => sum + item.selectedPrice * item.quantity, 0)

  const addToCart = (product: Product) => {
    // Mặc định lấy giá S để xử lý (Nếu sản phẩm không có giá S hoặc bằng -1, dùng tạm giá M)
    const priceToUse = product.priceS > 0 ? product.priceS : product.priceM

    const existingIndex = cart.findIndex((item) => item.product.id === product.id)
    if (existingIndex > -1) {
      const newCart = [...cart]
      newCart[existingIndex].quantity += 1
      setCart(newCart)
    } else {
      setCart([...cart, { product, quantity: 1, selectedPrice: priceToUse }])
    }
  }

  const updateQuantity = (productId: number, delta: number) => {
    const newCart = cart
      .map((item) => {
        if (item.product.id === productId) {
          const nextQty = item.quantity + delta
          return nextQty > 0 ? { ...item, quantity: nextQty } : null
        }
        return item
      })
      .filter(Boolean) as CartItem[]
    setCart(newCart)
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('Giỏ hàng chưa có món nào!')

    const orderId = `HD-${Date.now()}`

    // Chuẩn hóa cấu trúc payload đơn hàng để sẵn sàng đẩy lên API .NET
    const orderData = {
      id: orderId,
      totalAmount,
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.selectedPrice
      }))
    }

    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const isOnline = window.api ? window.api.isOnline() : true

      if (!isOnline) {
        // TRƯỜNG HỢP MẤT MẠNG: Đẩy dữ liệu xuống SQLite thông qua cây cầu Preload
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await window.api.saveOfflineOrder(orderData)
        alert(`[OFFLINE] Đã lưu hóa đơn tạm ${orderId} vào SQLite máy khách.`)
      } else {
        // TRƯỜNG HỢP CÓ MẠNG: Đẩy thẳng lên Postgres của Server .NET thông qua Axios
        // (Bạn có thể bổ sung hàm posApi.createOrder(orderData) vào đây)
        alert(`[ONLINE] Đã gửi thông tin thanh toán trực tiếp lên Cloud Server! ID: ${orderId}`)
      }
      setCart([])
    } catch (err) {
      alert('Hệ thống gặp lỗi xử lý thanh toán.')
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 w-screen text-gray-800 overflow-hidden font-sans">
      {/* CỘT TRÁI: DỮ LIỆU DANH MỤC DÒNG TỪ API */}
      <div className="w-48 bg-white border-r border-gray-200 flex flex-col justify-between shadow-sm">
        <div className="overflow-y-auto">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-amber-600 font-extrabold text-lg tracking-wide">KAY KAFE POS</h2>
          </div>
          <nav className="p-2 space-y-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCatId(cat.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer truncate ${
                  selectedCatId === cat.id
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Thông tin nhân viên & Logout */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
          <p className="text-xs text-gray-400">Nhân viên:</p>
          <p className="text-sm font-bold text-gray-700 truncate mb-2">@{user}</p>
          <button
            onClick={onLogout}
            className="w-full text-center text-xs py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded font-semibold border border-red-200 transition cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {/* CỘT GIỮA: LƯỚI SẢN PHẨM LOAD DỘNG */}
      <div className="flex-1 bg-gray-50 p-6 flex flex-col overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            {categories.find((c) => c.id === selectedCatId)?.name || 'Đang tải...'}
          </h1>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 font-semibold border border-emerald-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Hệ thống
            đang chạy trực tiếp
          </span>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            <span>Đang tải sản phẩm từ server .NET...</span>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {products.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="p-4 bg-white border border-gray-200 rounded-xl text-left hover:border-amber-400 hover:shadow-sm transition flex flex-col justify-between h-28 group cursor-pointer active:scale-[0.98]"
              >
                <span className="font-bold text-gray-800 group-hover:text-amber-600 transition text-sm line-clamp-2">
                  {p.name}
                </span>
                <span className="text-amber-600 font-extrabold text-xs">
                  {p.priceS > 0 ? p.priceS.toLocaleString() : p.priceM.toLocaleString()}đ
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* CỘT PHẢI: CHI TIẾT ĐƠN HÀNG VÀ THANH TOÁN */}
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col justify-between shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800 text-sm flex justify-between items-center">
            <span>Chi tiết hóa đơn</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-normal">
              {cart.reduce((s, c) => s + c.quantity, 0)} món
            </span>
          </h2>
        </div>

        {/* Thể hiện danh sách giỏ hàng real-time */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm space-y-2">
              <span>Vui lòng chọn món ăn/nước uống</span>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="flex justify-between items-center p-2.5 bg-white rounded-lg border border-gray-200 shadow-sm"
              >
                <div className="flex flex-col flex-1 min-w-0 pr-2">
                  <span className="font-semibold text-xs text-gray-800 truncate">
                    {item.product.name}
                  </span>
                  <span className="text-[11px] text-gray-400 font-medium">
                    {item.selectedPrice.toLocaleString()}đ
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.product.id, -1)}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold text-gray-800 w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.product.id, 1)}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-white space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Tạm tính</span>
              <span>{totalAmount.toLocaleString()}đ</span>
            </div>
            <div className="flex justify-between text-md font-black pt-1 border-t border-gray-100">
              <span className="text-gray-800">Tổng cộng:</span>
              <span className="text-amber-600">{totalAmount.toLocaleString()}đ</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-3 rounded-xl font-bold text-center text-sm transition flex items-center justify-center gap-2 ${
              cart.length === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/10 cursor-pointer'
            }`}
          >
            XUẤT HÓA ĐƠN & IN
          </button>
        </div>
      </div>
    </div>
  )
}
