import request from '@/utils/request'

// 查询载体分发详情列表
export function listDistributeDetail(query) {
  return request({
    url: '/carrier/DistributeDetail/list',
    method: 'get',
    params: query
  })
}

// 查询载体分发详情详细
export function getDistributeDetail(id) {
  return request({
    url: '/carrier/DistributeDetail/' + id,
    method: 'get'
  })
}

// 新增载体分发详情
export function addDistributeDetail(data) {
  return request({
    url: '/carrier/DistributeDetail',
    method: 'post',
    data: data
  })
}

// 修改载体分发详情
export function updateDistributeDetail(data) {
  return request({
    url: '/carrier/DistributeDetail',
    method: 'put',
    data: data
  })
}

// 删除载体分发详情
export function delDistributeDetail(id) {
  return request({
    url: '/carrier/DistributeDetail/' + id,
    method: 'delete'
  })
}
