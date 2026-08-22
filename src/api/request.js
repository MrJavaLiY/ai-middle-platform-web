import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/yx-ai-middle-platform',
  timeout: 30000
})

// 后端 PublicResult 成功状态码集合（100~108，对应 ResultStatus.SUCCESS ~ SUCCESS_INSTALL）
const SUCCESS_STATUSES = [100, 101, 102, 103, 104, 105, 106, 107, 108]

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    // 后端统一返回格式: { status: 200, msg: '...', data: ... }
    if (SUCCESS_STATUSES.includes(res.status)) {
      return res.data
    }
    ElMessage.error(res.msg || '请求失败')
    return Promise.reject(new Error(res.msg || '请求失败'))
  },
  (error) => {
    ElMessage.error(error.message || '网络异常')
    return Promise.reject(error)
  }
)

export default request
