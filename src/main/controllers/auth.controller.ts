import { app } from 'electron'
import { join } from 'path'
import {safeStorage} from 'electron'
import fs from 'fs'

const tokenFilePath = join(app.getPath('userData'), 'secure_token.dat')
export const authController = {
  saveToken: async (plainToken: string) => {
    if(!safeStorage.isEncryptionAvailable()){
      return {
        success: false,
        message: 'Hệ thống không hỗ trợ lưu trữ an toàn. Vui lòng cập nhật hệ điều hành.'
      }
    }
    try{
      const encryptedBuffer = safeStorage.encryptString(plainToken);
      fs.writeFileSync(tokenFilePath, encryptedBuffer);
      return {success: true}
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }

    }
  },
  getToken: async () => {
    if(!fs.existsSync(tokenFilePath)){
      return {
        success: true,
        data: null
      }
    }
    if(!safeStorage.isEncryptionAvailable()){
      return {
        success: false,
        message: 'Hệ thống không hỗ trợ lưu trữ an toàn. Vui lòng cập nhật hệ điều hành.'
      }
    }

    try{
      const encryptedBuffer = fs.readFileSync(tokenFilePath);
      const decryptedBuffer = safeStorage.decryptString(encryptedBuffer);
      return {
        success: true,
        data: decryptedBuffer
      }
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }
    }

  },
  deleteToken: async () => {
    try{
      if(fs.existsSync(tokenFilePath)){
        fs.unlinkSync(tokenFilePath);
      }
      return {
        success: true
      }
    }catch (error:any) {
      return {
        success: false,
        message: error.message
      }
    }
  }
}
