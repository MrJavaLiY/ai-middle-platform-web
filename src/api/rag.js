import request from './request'

// 查询Milvus知识库（Collection）列表
export function listCollections() {
  return request({
    url: '/milvus-rag/collection/list',
    method: 'get'
  })
}
