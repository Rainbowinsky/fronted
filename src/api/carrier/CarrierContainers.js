import request from '@/utils/request'

// 查询容器载体关联列表
export function listCarrierContainers(query) {
  return request({
    url: '/carrier/CarrierContainers/list',
    method: 'get',
    params: query
  })
}

// 查询容器载体关联详细
export function getCarrierContainers(id) {
  return request({
    url: '/carrier/CarrierContainers/' + id,
    method: 'get'
  })
}

// 新增容器载体关联
export function addCarrierContainers(data) {
  return request({
    url: '/carrier/CarrierContainers',
    method: 'post',
    data: data
  })
}

// 修改容器载体关联
export function updateCarrierContainers(data) {
  return request({
    url: '/carrier/CarrierContainers',
    method: 'put',
    data: data
  })
}

// 删除容器载体关联
export function delCarrierContainers(id) {
  return request({
    url: '/carrier/CarrierContainers/' + id,
    method: 'delete'
  })
}
