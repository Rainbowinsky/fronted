import request from '@/utils/request'

// 查询区域列表
export function listLocation(query) {
  return request({
    url: '/carrier/location/list',
    method: 'get',
    params: query
  })
}

// 查询区域详细
export function getLocation(id) {
  return request({
    url: '/carrier/location/' + id,
    method: 'get'
  })
}

// 新增区域
export function addLocation(data) {
  return request({
    url: '/carrier/location',
    method: 'post',
    data: data
  })
}

// 修改区域
export function updateLocation(data) {
  return request({
    url: '/carrier/location',
    method: 'put',
    data: data
  })
}

// 删除区域
export function delLocation(id) {
  return request({
    url: '/carrier/location/' + id,
    method: 'delete'
  })
}
