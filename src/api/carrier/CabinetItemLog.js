import request from '@/utils/request'

// 查询柜格操作日志列表
export function listCabinetItemLog(query) {
  return request({
    url: '/carrier/CabinetItemLog/list',
    method: 'get',
    params: query
  })
}

// 查询柜格操作日志详细
export function getCabinetItemLog(id) {
  return request({
    url: '/carrier/CabinetItemLog/' + id,
    method: 'get'
  })
}

// 新增柜格操作日志
export function addCabinetItemLog(data) {
  return request({
    url: '/carrier/CabinetItemLog',
    method: 'post',
    data: data
  })
}

// 修改柜格操作日志
export function updateCabinetItemLog(data) {
  return request({
    url: '/carrier/CabinetItemLog',
    method: 'put',
    data: data
  })
}

// 删除柜格操作日志
export function delCabinetItemLog(id) {
  return request({
    url: '/carrier/CabinetItemLog/' + id,
    method: 'delete'
  })
}
