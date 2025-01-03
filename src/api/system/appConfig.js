import request from '@/utils/request'

// 查询对接系统信息列表
export function listAppConfig(query) {
  return request({
    url: '/system/appConfig/list',
    method: 'get',
    params: query
  })
}

// 查询对接系统信息详细
export function getAppConfig(id) {
  return request({
    url: '/system/appConfig/' + id,
    method: 'get'
  })
}

// 新增对接系统信息
export function addAppConfig(data) {
  return request({
    url: '/system/appConfig',
    method: 'post',
    data: data
  })
}

// 修改对接系统信息
export function updateAppConfig(data) {
  return request({
    url: '/system/appConfig',
    method: 'put',
    data: data
  })
}

// 删除对接系统信息
export function delAppConfig(id) {
  return request({
    url: '/system/appConfig/' + id,
    method: 'delete'
  })
}
