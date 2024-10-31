import request from '@/utils/request'

// 查询容器列表
export function listContainers(query) {
  return request({
    url: '/carrier/containers/list',
    method: 'get',
    params: query
  })
}

// 查询容器详细
export function getContainers(id) {
  return request({
    url: '/carrier/containers/' + id,
    method: 'get'
  })
}

// 新增容器
export function addContainers(data) {
  return request({
    url: '/carrier/containers',
    method: 'post',
    data: data
  })
}

// 修改容器
export function updateContainers(data) {
  return request({
    url: '/carrier/containers',
    method: 'put',
    data: data
  })
}

// 删除容器
export function delContainers(id) {
  return request({
    url: '/carrier/containers/' + id,
    method: 'delete'
  })
}
