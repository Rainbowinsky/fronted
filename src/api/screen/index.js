import request from '@/utils/request'

// 大屏统计_告警统计
export function getStatisticsAlarm() {
  return request({
    url: '/carrier/statistics/selectStatisticsAlarm',
    method: 'get'
  })
}
// 大屏统计_借阅归还
export function getStatisticsBorrow() {
  return request({
    url: '/carrier/statistics/selectStatisticsBorrow',
    method: 'get'
  })
}
// 大屏统计_载体统计
export function getStatisticsCarrier() {
  return request({
    url: '/carrier/statistics/selectStatisticsCarrier',
    method: 'get'
  })
}
// 大屏统计_载体类型统计
export function getStatisticsCarrierType() {
  return request({
    url: '/carrier/statistics/selectStatisticsCarrierType',
    method: 'get'
  })
}
// 大屏统计_设备类型
export function getStatisticsDeviceType() {
  return request({
    url: '/carrier/statistics/selectStatisticsDeviceType',
    method: 'get'
  })
}
// 大屏统计_设备类型详情
export function getStatisticsDeviceTypeDateil() {
  return request({
    url: '/carrier/statistics/selectStatisticsDeviceTypeDateil',
    method: 'get'
  })
}
// 大屏统计_携带外出
export function getStatisticsInOut(data) {
  return request({
    url: '/carrier/statistics/selectDataStatisticsInOut',
    method: 'post',
    data,
  })
}



