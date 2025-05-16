import request from '@/utils/request'

// 列表
export function list(data) {
  return request({
    url: '/capture/collectionBox/list',
    method: 'post',
    data: data
  })
}


// 新增\编辑
export function addOrEdit(data) {
  return request({
    url: '/capture/collectionBox',
    method: 'post',
    params: data
  })
}

// 状态
export function collectionBoxStatus(data) {
  return request({
    url: '/capture/enums/collectionBoxStatus',
    method: 'get'
  })
}

// 修改状态
export function editCollectionBoxStatus(id, params) {
  return request({
    url: `/capture/collectionBox/updateStatus/${id}`,
    method: 'put',
    params: params
  })
}
//查询待注册的v2收缴柜
export function boxQuery() {
  return request({
    url: `/capture/box-v2/query`,
    method: 'get'
  })
}

//开锁模式
export function lockMode() {
  return request({
    url: `/capture/enums/lockMode`,
    method: 'get'
  })
}
// 修改设备设置
export function updateConfig(params) {
  return request({
    url: '/capture/box-v2/updateConfig',
    method: 'get',
    params
  })
}

// 清空报警日志
export function clearAlarm(params) {
  return request({
    url: '/capture/box-v2/clearAlarm',
    method: 'get',
    params
  })
}
// 清空载体
export function clearCarrier(params) {
  return request({
    url: '/capture/box-v2/clearCarrier',
    method: 'get',
    params
  })
}
// 清空指纹
export function clearFinger(params) {
  return request({
    url: '/capture/box-v2/clearFinger',
    method: 'get',
    params
  })
}