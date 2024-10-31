import request from '@/utils/request'

// 查询载体操作列表
export function listCarrierOperationLog(query) {
  return request({
    url: '/carrier/CarrierOperationLog/list',
    method: 'get',
    params: query
  })
}

// 查询载体操作详细
export function getCarrierOperationLog(id) {
  return request({
    url: '/carrier/CarrierOperationLog/' + id,
    method: 'get'
  })
}

// 新增载体操作
export function addCarrierOperationLog(data) {
  return request({
    url: '/carrier/CarrierOperationLog',
    method: 'post',
    data: data
  })
}

// 修改载体操作
export function updateCarrierOperationLog(data) {
  return request({
    url: '/carrier/CarrierOperationLog',
    method: 'put',
    data: data
  })
}

// 删除载体操作
export function delCarrierOperationLog(id) {
  return request({
    url: '/carrier/CarrierOperationLog/' + id,
    method: 'delete'
  })
}
