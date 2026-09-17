import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // 请求的前缀
  timeout: 5000, // 请求的超时时间
})

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么
    const token = localStorage.getItem('token')// 从localStorage中获取token
    if (token) {
      config.headers['token'] = token// 将token添加到请求头中
    }
    return config// 返回配置信息
  },
  (error) => {
    // 对请求错误做些什么
    return Promise.reject(error)// 返回错误信息
  }
)

// 响应拦截器
service.interceptors.response.use(// 响应拦截器
  (response) => {
    // 对响应数据做点什么
    const { data, config } = response// 从响应中提取数据和配置信息 就是200 ...
    // 处理业务状态码
    if (data.code === '200') {// 成功
        return data.data// 返回成功数据
    } else {
        if (data.code === '-1') {
          if (!config.url?.includes('/login')) {// 登录过期
            ElMessage.error(data.msg || '登录过期，请重新登录')

            // 清除登录信息
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            window.location.href = '/auth/login'
          } else {
            ElMessage.error(data.msg || '登录过期，请重新登录')
            return Promise.reject('网络请求失败....')
          }
        }
    }
    return response
  },
  (error) => {
    // 对响应错误做点什么
    return Promise.reject(error)
  }
)

export default service