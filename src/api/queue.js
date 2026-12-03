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

// 提交RAG检索增强推理任务（先检索知识库再推理，回调携带来源引用）
export function submitRagTask(data) {
  return request({
    url: '/api/ai/inference/submit-rag',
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

// 查询线程池状态
export function getPoolStatus() {
  return request({
    url: '/api/ai/inference/pools/status',
    method: 'get'
  })
}

// 动态调整线程池大小
export function resizePool(poolKey, poolSize) {
  return request({
    url: `/api/ai/inference/pools/${poolKey}/resize`,
    method: 'post',
    params: { poolSize }
  })
}

// 关闭指定线程池
export function shutdownPool(poolKey) {
  return request({
    url: `/api/ai/inference/pools/${poolKey}/shutdown`,
    method: 'post'
  })
}

// 手动心跳检测
export function triggerHeartbeat(id) {
  return request({
    url: `/api/ai/model-config/${id}/heartbeat`,
    method: 'post'
  })
}

// 查询Ollama配置
export function getOllamaConfig() {
  return request({
    url: '/api/ai/inference/ollama/config',
    method: 'get'
  })
}
