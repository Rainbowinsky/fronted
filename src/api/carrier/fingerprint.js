import request from '@/utils/request'

// 查询指纹管理列表
export function listFingerprint(query) {
  return request({
    url: '/carrier/fingerprint/list',
    method: 'get',
    params: query
  })
}

// 查询指纹管理详细
export function getFingerprint(id) {
  return request({
    url: '/carrier/fingerprint/' + id,
    method: 'get'
  })
}

// 新增指纹管理
export function addFingerprint(data) {
  return request({
    url: '/carrier/fingerprint',
    method: 'post',
    data: data
  })
}

// 修改指纹管理
export function updateFingerprint(data) {
  return request({
    url: '/carrier/fingerprint',
    method: 'put',
    data: data
  })
}

// 删除指纹管理
export function delFingerprint(id) {
  return request({
    url: '/carrier/fingerprint/' + id,
    method: 'delete'
  })
}
