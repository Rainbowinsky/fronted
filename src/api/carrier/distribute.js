import request from '@/utils/request'

// 查询载体分发申请列表
export function listDistribute(query) {
  return request({
    url: '/carrier/distribute/list',
    method: 'get',
    params: query
  })
}

// 查询载体分发申请详细
export function getDistribute(id) {
  return request({
    url: '/carrier/distribute/' + id,
    method: 'get'
  })
}

// 新增载体分发申请
export function addDistribute(data) {
  return request({
    url: '/carrier/distribute',
    method: 'post',
    data: data
  })
}

// 修改载体分发申请
export function updateDistribute(data) {
  return request({
    url: '/carrier/distribute',
    method: 'put',
    data: data
  })
}

// 删除载体分发申请
export function delDistribute(id) {
  return request({
    url: '/carrier/distribute/' + id,
    method: 'delete'
  })
}
