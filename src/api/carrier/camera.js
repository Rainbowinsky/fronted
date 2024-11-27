import request from '@/utils/request'

// 查询摄像头信息列表
export function listCamera(query) {
  return request({
    url: '/carrier/camera/list',
    method: 'get',
    params: query
  })
}

// 查询摄像头信息详细
export function getCamera(id) {
  return request({
    url: '/carrier/camera/' + id,
    method: 'get'
  })
}

// 新增摄像头信息
export function addCamera(data) {
  return request({
    url: '/carrier/camera',
    method: 'post',
    data: data
  })
}

// 修改摄像头信息
export function updateCamera(data) {
  return request({
    url: '/carrier/camera',
    method: 'put',
    data: data
  })
}

// 删除摄像头信息
export function delCamera(id) {
  return request({
    url: '/carrier/camera/' + id,
    method: 'delete'
  })
}
// 获取服务
export function getWebrtcConfig() {
  return request({
    url: '/carrier/camera/getWebrtcConfig',
    method: 'get'
  })
}