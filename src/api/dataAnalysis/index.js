import request from '@/utils/request'

// 数据分析_载体统计
export function postCarrierStatistics(data) {
  return request({
    url: '/carrier/statistics/selectDataCarrierStatistics',
    method: 'POST',
    data
  })
}
// 数据分析_借阅统计
export function postStatisticsBorrow(data) {
  return request({
    url: '/carrier/statistics/selectDataStatisticsBorrow',
    method: 'POST',
    data
  })
}
// 数据分析_设备统计
export function postStatisticsDevice(data) {
  return request({
    url: '/carrier/statistics/selectDataStatisticsDevice',
    method: 'POST',
    data
  })
}


