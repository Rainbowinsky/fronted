import request from '@/utils/request'

// 查询销毁申请列表
export function listDestruction(query) {
  return request({
    url: '/destruction/destruction/list',
    method: 'get',
    params: query
  })
}

// 查询销毁申请详细
export function getDestruction(id) {
  return request({
    url: '/destruction/destruction/' + id,
    method: 'get'
  })
}

// 新增销毁申请
export function addDestruction(data) {
  return request({
    url: '/destruction/destruction',
    method: 'post',
    data: data
  })
}

// 修改销毁申请
export function updateDestruction(data) {
  return request({
    url: '/destruction/destruction',
    method: 'put',
    data: data
  })
}

// 删除销毁申请
export function delDestruction(id) {
  return request({
    url: '/destruction/destruction/' + id,
    method: 'delete'
  })
}
