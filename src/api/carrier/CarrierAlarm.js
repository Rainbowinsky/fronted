import request from '@/utils/request'

// 查询载体告警列表
export function listCarrierAlarm(query) {
  return request({
    url: '/carrier/CarrierAlarm/list',
    method: 'get',
    params: query
  })
}

// 查询载体告警详细
export function getCarrierAlarm(id) {
  return request({
    url: '/carrier/CarrierAlarm/' + id,
    method: 'get'
  })
}

// 新增载体告警
export function addCarrierAlarm(data) {
  return request({
    url: '/carrier/CarrierAlarm',
    method: 'post',
    data: data
  })
}

// 修改载体告警
export function updateCarrierAlarm(data) {
  return request({
    url: '/carrier/CarrierAlarm',
    method: 'put',
    data: data
  })
}

// 删除载体告警
export function delCarrierAlarm(id) {
  return request({
    url: '/carrier/CarrierAlarm/' + id,
    method: 'delete'
  })
}
