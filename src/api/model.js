import request from './request'

// 分页查询模型配置
export function queryConfigs(params) {
  return request({
    url: '/api/ai/model-config/list',
    method: 'get',
    params
  })
}

// 查询配置详情
export function getConfigDetail(id) {
  return request({
    url: `/api/ai/model-config/${id}`,
    method: 'get'
  })
}

// 新增/编辑配置
export function saveConfig(data) {
  return request({
    url: '/api/ai/model-config/save',
    method: 'post',
    data
  })
}

// 删除配置
export function deleteConfig(id) {
  return request({
    url: `/api/ai/model-config/${id}`,
    method: 'delete'
  })
}

// 启动配置
export function startConfig(id) {
  return request({
    url: `/api/ai/model-config/${id}/start`,
    method: 'post'
  })
}

// 停止配置
export function stopConfig(id) {
  return request({
    url: `/api/ai/model-config/${id}/stop`,
    method: 'post'
  })
}

// 文本向量化
export function generateEmbedding(data) {
  return request({
    url: '/api/ai/embedding/generate',
    method: 'post',
    data
  })
}
