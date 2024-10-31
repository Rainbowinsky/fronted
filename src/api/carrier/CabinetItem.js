import request from '@/utils/request'

// 查询柜格列表
export function listCabinetItem(query) {
  return request({
    url: '/carrier/CabinetItem/list',
    method: 'get',
    params: query
  })
}

// 查询柜格详细
export function getCabinetItem(id) {
  return request({
    url: '/carrier/CabinetItem/' + id,
    method: 'get'
  })
}

// 新增柜格
export function addCabinetItem(data) {
  return request({
    url: '/carrier/CabinetItem',
    method: 'post',
    data: data
  })
}

// 修改柜格
export function updateCabinetItem(data) {
  return request({
    url: '/carrier/CabinetItem',
    method: 'put',
    data: data
  })
}

// 删除柜格
export function delCabinetItem(id) {
  return request({
    url: '/carrier/CabinetItem/' + id,
    method: 'delete'
  })
}
