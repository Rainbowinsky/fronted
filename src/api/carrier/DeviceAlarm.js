import request from '@/utils/request'

// 查询设备告警列表
export function listDeviceAlarm(query) {
  return request({
    url: '/carrier/DeviceAlarm/list',
    method: 'get',
    params: query
  })
}

// 查询设备告警详细
export function getDeviceAlarm(id) {
  return request({
    url: '/carrier/DeviceAlarm/' + id,
    method: 'get'
  })
}

// 新增设备告警
export function addDeviceAlarm(data) {
  return request({
    url: '/carrier/DeviceAlarm',
    method: 'post',
    data: data
  })
}

// 修改设备告警
export function updateDeviceAlarm(data) {
  return request({
    url: '/carrier/DeviceAlarm',
    method: 'put',
    data: data
  })
}

// 删除设备告警
export function delDeviceAlarm(id) {
  return request({
    url: '/carrier/DeviceAlarm/' + id,
    method: 'delete'
  })
}
