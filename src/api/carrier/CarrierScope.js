import request from '@/utils/request'

// 查询知悉范围列表
export function listCarrierScope(query) {
  return request({
    url: '/carrier/CarrierScope/list',
    method: 'get',
    params: query
  })
}

// 查询知悉范围详细
export function getCarrierScope(id) {
  return request({
    url: '/carrier/CarrierScope/' + id,
    method: 'get'
  })
}

// 新增知悉范围
export function addCarrierScope(data) {
  return request({
    url: '/carrier/CarrierScope',
    method: 'post',
    data: data
  })
}

// 修改知悉范围
export function updateCarrierScope(data) {
  return request({
    url: '/carrier/CarrierScope',
    method: 'put',
    data: data
  })
}

// 删除知悉范围
export function delCarrierScope(id) {
  return request({
    url: '/carrier/CarrierScope/' + id,
    method: 'delete'
  })
}
