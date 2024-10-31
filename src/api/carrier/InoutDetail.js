import request from '@/utils/request'

// 查询载体出入详情列表
export function listInoutDetail(query) {
  return request({
    url: '/carrier/InoutDetail/list',
    method: 'get',
    params: query
  })
}

// 查询载体出入详情详细
export function getInoutDetail(id) {
  return request({
    url: '/carrier/InoutDetail/' + id,
    method: 'get'
  })
}

// 新增载体出入详情
export function addInoutDetail(data) {
  return request({
    url: '/carrier/InoutDetail',
    method: 'post',
    data: data
  })
}

// 修改载体出入详情
export function updateInoutDetail(data) {
  return request({
    url: '/carrier/InoutDetail',
    method: 'put',
    data: data
  })
}

// 删除载体出入详情
export function delInoutDetail(id) {
  return request({
    url: '/carrier/InoutDetail/' + id,
    method: 'delete'
  })
}
