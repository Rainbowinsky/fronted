import request from '@/utils/request'

// 查询销毁申请详情列表
export function listDestructionDetail(query) {
  return request({
    url: '/carrier/DestructionDetail/list',
    method: 'get',
    params: query
  })
}

// 查询销毁申请详情详细
export function getDestructionDetail(id) {
  return request({
    url: '/carrier/DestructionDetail/' + id,
    method: 'get'
  })
}

// 新增销毁申请详情
export function addDestructionDetail(data) {
  return request({
    url: '/carrier/DestructionDetail',
    method: 'post',
    data: data
  })
}

// 修改销毁申请详情
export function updateDestructionDetail(data) {
  return request({
    url: '/carrier/DestructionDetail',
    method: 'put',
    data: data
  })
}

// 删除销毁申请详情
export function delDestructionDetail(id) {
  return request({
    url: '/carrier/DestructionDetail/' + id,
    method: 'delete'
  })
}
