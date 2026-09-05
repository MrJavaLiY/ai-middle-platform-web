import request from './request'

// 分页查询推理任务
export function queryTasks(params) {
  return request({
    url: '/api/ai/inference/tasks',
    method: 'get',
    params
  })
}

// 查询任务详情
export function getTaskDetail(id) {
  return request({
    url: `/api/ai/inference/tasks/${id}`,
    method: 'get'
  })
}

// 提交推理任务
export function submitTask(data) {
  return request({
    url: '/api/ai/inference/submit',
    method: 'post',
    data
  })
}

// 取消任务
export function cancelTask(id) {
  return request({
    url: `/api/ai/inference/tasks/${id}/cancel`,
    method: 'post'
  })
}

// 分页查询审计日志
export function queryAuditLogs(params) {
  return request({
    url: '/api/ai/inference/audit/logs',
    method: 'get',
    params
  })
}

// 查询审计日志详情
export function getAuditLogDetail(id) {
  return request({
    url: `/api/ai/inference/audit/logs/${id}`,
    method: 'get'
  })
}

// 查询Ollama配置
export function getOllamaConfig() {
  return request({
    url: '/api/ai/inference/ollama/config',
    method: 'get'
  })
}
