# pos-electron-app

An Electron application with React and TypeScript

# Cấu trúc thư mục dự án:

`src/renderer/src/
├── api/                   # Tầng giao tiếp Network
│   ├── axiosClient.ts     # File instance Axios chung (đã tạo)
│   └── posApi.ts          # Các hàm call API nghiệp vụ (Đổi sang API thật)
├── types/                 # Quản lý toàn bộ Type/Interface của hệ thống
│   ├── api.types.ts       # Kiểu dữ liệu Response chung từ .NET
│   ├── category.types.ts  # Kiểu dữ liệu Danh mục
│   └── product.types.ts   # Kiểu dữ liệu Sản phẩm
├── components/            # Các UI Components dùng chung (Button, Input, Loading...)
│   └── Shared/
├── features/
│   ├── auth/              # Module Đăng nhập
│   │   └── LoginScreen.tsx
│   └── pos/               # Module Bán hàng chính
│       ├── MainPosScreen.tsx
│       ├── CategoryList.tsx
│       ├── ProductGrid.tsx
│       └── OrderCart.tsx
├── assets/                # CSS, Images
├── App.tsx                # Luồng điều hướng chính
└── main.tsx               # Entry point của React`

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```
# electron-pos-kaykafe
