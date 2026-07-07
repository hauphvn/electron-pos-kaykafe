// src/renderer/src/api/posApi.ts
import axiosClient from './axiosClient'
import { ApiResponse } from '../types/api.types'
import { Category } from '../types/category.types'
import { Product } from '../types/product.types'

export const posApi = {
  // 1. Get All Categories
  getCategories: (): Promise<ApiResponse<Category[]>> => {
    return axiosClient.get('/Category/CustomerWeb/GetAll')
  },

  // 2. Get Products by Category ID
  getProductsByCategory: (categoryId: number, status = true): Promise<ApiResponse<Product[]>> => {
    return axiosClient.get('/Product/CustomerWeb/GetAll', {
      params: {
        CategoryId: categoryId,
        Status: status
      }
    })
  }
}
