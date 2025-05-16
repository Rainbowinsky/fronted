import request from '@/utils/request'

// 我的审批数
export function getExamineCount() {
  return request({
    url: '/count/homePage/examineCount',
    method: 'get',
  })
}
// 我的申请数
export function getApplicationCount() {
  return request({
    url: '/count/homePage/applicationCount',
    method: 'get',
  })
}

// 我的申请列表
export function getApplicationList(params) {
  return request({
    url: '/count/homePage/applicationList',
    method: 'get',
    params,
  })
}

// 我的审批列表
export function getExamineList(params) {
  return request({
    url: '/count/homePage/examineList',
    method: 'get',
    params,
  })
}

// 告警统计
export function getDeviceAlarmCount() {
  return request({
    url: '/count/homePage/deviceAlarmCount',
    method: 'get',
  })
}
// 载体告警数
export function getCarrierAlarmCount() {
  return request({
    url: '/count/homePage/carrierAlarmCount',
    method: 'get',
  })
}
// 他人借用逾期催还数
export function getOtherOverdueAlarmCount() {
  return request({
    url: '/count/homePage/otherOverdueAlarmCount',
    method: 'get',
  })
}
// 他人借用逾期催列表
export function getOtherOverdueAlarmList(params) {
  return request({
    url: '/count/homePage/otherOverdueAlarmList',
    method: 'get',
    params,
  })
}

// 我的超期告警
export function getOverdueAlarmCount() {
  return request({
    url: '/count/homePage/overdueAlarmCount',
    method: 'get',
  })
}
// 我的超期告警列表
export function getoverdueAlarmList(params) {
  return request({
    url: '/count/homePage/overdueAlarmList',
    method: 'get',
    params
  })
}

// 载体统计（根据知悉范围）
export function getCarrierChart(params) {
  return request({
    url: '/count/homePage/carrierChart',
    method: 'get',
    params
  })
}

// 设备告警统计
export function getDeviceAlarmChart() {
  return request({
    url: '/count/homePage/deviceAlarmChart',
    method: 'get',
  })
}

// 催还提醒
export function postNotice(data) {
  return request({
    url: '/system/notice',
    method: 'post',
    data
  })
}



