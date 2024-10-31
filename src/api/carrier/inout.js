import request from '@/utils/request'

// 查询载体出入申请列表
export function listInout(query) {
  return request({
    url: '/carrier/inout/list',
    method: 'get',
    params: query
  })
}

// 查询载体出入申请详细
export function getInout(id) {
  return request({
    url: '/carrier/inout/' + id,
    method: 'get'
  })
}

// 新增载体出入申请
export function addInout(data) {
  return request({
    url: '/carrier/inout',
    method: 'post',
    data: data
  })
}

// 修改载体出入申请
export function updateInout(data) {
  return request({
    url: '/carrier/inout',
    method: 'put',
    data: data
  })
}

// 删除载体出入申请
export function delInout(id) {
  return request({
    url: '/carrier/inout/' + id,
    method: 'delete'
  })
}
