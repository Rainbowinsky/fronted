import request from '@/utils/request'
//分页查询
export function getList(params) {
  return request({
    url: '/capture/delivery/list',
    method: '',
    params: params
  })
}

// 送销任务状态
export function queryDeliveryStatus(data) {
  return request({
    url: '/capture/enums/queryDeliveryStatus',
    method: 'get'
  })
}
// 单据详情
export function receipt(params) {
  return request({
    url: '/capture/delivery/receipt',
    method: 'get',
    params:params
  })
}
// 刻录光盘
export function printCD(params) {
  return request({
    url: '/capture/delivery/printCD',
    method: 'get',
    params:params
  })
}
// 发送单据
export function sendReceipt(params) {
  return request({
    url: '/capture/delivery/sendReceipt',
    method: 'get',
    params:params
  })
}
// 校验单据
export function checkDocument(params) {
  return request({
    url: '/capture/delivery/checkDocument',
    method: 'get',
    params:params
  })
}
// 撤销任务
export function revokeTask(params) {
  return request({
    url: '/capture/delivery/revokeTask',
    method: 'get',
    params:params
  })
}

// 打印单据
export function printReceipt(params) {
  return request({
    url: '/capture/delivery/printReceipt',
    method: 'get',
    params:params
  })
}

// 完成任务
export function completeTask(params) {
  return request({
    url: '/capture/delivery/completeTask',
    method: 'get',
    params:params
  })
}


export function deliveryremark(data) {
  return request({
    url: '/capture/delivery/remark',
    method: 'post',
    data:data
  })
}



//修改异常任务处理明细
export function abnormalityupdateProcessDetail(data) {
  return request({
    url: '/capture/abnormality/updateProcessDetail',
    method: 'post',
    data: data
  })
}

//新增容器
export function carrieradd(data) {
  return request({
    url: '/capture/carrier/add',
    method: 'post',
    data: data
  })
}
//导出日志
export function updatePexport(data) {
  return request({
    url: '/capture/abnormality/export',
    method: 'post',
    params: data
  })
}
export function enumsexceptionType(data) {
  return request({
    url: '/capture/enums/exceptionType',
    method: 'get',
    params: data
  })
}
export function abnormalitylist(data) {
  return request({
    url: '/capture/abnormality/list',
    method: 'get',
    params: data
  })
}

export function getSelectVesselList(id) {
  return request({
    url: `/carrier/capture/selectVesselList/${id}`,
    method: 'get',
  })
}


