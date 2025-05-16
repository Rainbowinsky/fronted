import request from '@/utils/request'

// 查询载体授权通道门列表
export function listMediumAuthDoor(query) {
  return request({
    url: '/carrier/MediumAuthDoor/list',
    method: 'get',
    params: query
  })
}

// 查询载体授权通道门详细
export function getMediumAuthDoor(id) {
  return request({
    url: '/carrier/MediumAuthDoor/' + id,
    method: 'get'
  })
}

// 新增载体授权通道门
export function addMediumAuthDoor(data) {
  return request({
    url: '/carrier/MediumAuthDoor',
    method: 'post',
    data: data
  })
}

// 修改载体授权通道门
export function updateMediumAuthDoor(data) {
  return request({
    url: '/carrier/MediumAuthDoor',
    method: 'put',
    data: data
  })
}

// 删除载体授权通道门
export function delMediumAuthDoor(data) {
  return request({
    url: '/carrier/MediumAuthDoor/cancel',
    method: 'delete',
    data: data
  })
}
