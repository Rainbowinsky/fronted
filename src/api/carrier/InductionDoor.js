import request from '@/utils/request'

// 查询通道门列表
export function listInductionDoor(query) {
  return request({
    url: '/carrier/InductionDoor/list',
    method: 'get',
    params: query
  })
}

// 查询通道门详细
export function getInductionDoor(id) {
  return request({
    url: '/carrier/InductionDoor/' + id,
    method: 'get'
  })
}

// 新增通道门
export function addInductionDoor(data) {
  return request({
    url: '/carrier/InductionDoor',
    method: 'post',
    data: data
  })
}

// 修改通道门
export function updateInductionDoor(data) {
  return request({
    url: '/carrier/InductionDoor',
    method: 'put',
    data: data
  })
}

// 删除通道门
export function delInductionDoor(id) {
  return request({
    url: '/carrier/InductionDoor/' + id,
    method: 'delete'
  })
}
