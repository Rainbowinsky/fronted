import request from '@/utils/request'

// 容器状态
export function enumscarrierStatus(data) {
  return request({
    url: '/capture/enums/carrierStatus',
    method: 'get',
    params:data
  })
}

// 容器类型
export function enumscontainerType(data) {
  return request({
    url: '/capture/enums/containerType',
    method: 'get',
    params:data
  })
}


// 生产厂商
export function enumsmanufacturer(data) {
  return request({
    url: '/capture/enums/manufacturer',
    method: 'get',
    params:data
  })
}


// 载体明细状态
export function enumscarrierDetailsStatus(data) {
  return request({
    url: '/capture/enums/carrierDetailsStatus',
    method: 'get',
    params:data
  })
}

//分页查询
export function carrierlist(data) {
  return request({
    url: '/capture/carrier/list',
    method: 'get',
    params:data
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
//更新容器
export function carrierupdate(data) {
  return request({
    url: '/capture/carrier/updateStatus',
    method: 'post',
    data: data
  })
}

//更新备注
export function carrierUpdateRemark(data) {
  return request({
    url: '/capture/carrier/updateRemark',
    method: 'post',
    data: data
  })
}


//更新临时编码
export function carrierUpdateTempNo(data) {
  return request({
    url: '/capture/carrier/updateTempNo',
    method: 'post',
    data: data
  })
}

//批量预约送销
export function carrierbatchUpdate(data) {
  return request({
    url: '/capture/carrier/batchUpdate',
    method: 'post',
    data: data
  })
}

//载体查询
export function carrierDetailslist(data) {
  return request({
    url: '/capture/carrierDetails/list',
    method: 'get',
    params:data
  })
}
//载体类型
export function enumscarrierType(data) {
  return request({
    url: '/capture/enums/carrierType',
    method: 'get',
    params: data
  })
}



//是否原件
export function enumsoriginalType(data) {
  return request({
    url: '/capture/enums/originalType',
    method: 'get',
    params: data
  })
}

//密集
export function enumsorsecurity(data) {
  return request({
    url: '/capture/enums/security',
    method: 'get',
    params: data
  })
}
//新增载体
export function carrierDetailsadd(data) {
  return request({
    url: '/capture/carrierDetails/add',
    method: 'post',
    data: data
  })
}

//更新载体
export function carrierDetailupdate(data) {
  return request({
    url: '/capture/carrierDetails/update',
    method: 'post',
    data: data
  })
}
//删除载体
export function carrierDetailudel(data) {
  return request({
    url: '/capture/carrierDetails/del',
    method: 'get',
    params: data
  })
}
//异常报备
export function carrierDexceptionRepor(data) {
  return request({
    url: '/capture/carrier/exceptionRepor',
    method: 'post',
    data: data
  })
}
//异常报备-li
export function carrierDetailsexceptionRepor(data) {
  return request({
    url: '/capture/carrier/exceptionRepor',
    method: 'post',
    data: data
  })
}

//新建送销任务
export function deliveryadd(data) {
  return request({
    url: '/capture/delivery/add',
    method: 'get',
    params: data
  })
}
//查看载体数量
export function carrierDetailsqueryDetailCount(data) {
  return request({
    url: '/capture/carrierDetails/queryDetailCount',
    method: 'GET',
    params: data
  })
}


//生成序列号
export function batchCreateSerial(data) {
  return request({
    url: '/capture/carrierDetails/batchCreateSerial',
    method: 'post',
    params: data
  })
}

//打印序列号
export function batchQrcode(data) {
  return request({
    url: '/capture/print/qrcode',
    method: 'post',
    data: data
  })
}

//配置重置
export function boxReset() {
  return request({
    url: `/capture/lock/boxReset`,
    method: 'post'
  })
}


//开始盘点
export function startPhone() {
  return request({
    url: `/capture/carrier/start-phone`,
    method: 'post'
  })
}

//结束盘点
export function stopPhone() {
  return request({
    url: `/capture/carrier/stop-phone`,
    method: 'post'
  })
}
//载体类型
export function carrierType() {
  return request({
    url: `/capture/enums/carrierType`,
    method: 'get'
  })
}

//新增载体收缴申请
export function postAddCapture(data) {
  return request({
    url: `/carrier/capture`,
    method: 'POST',
    data
  })
}

//查询载体收缴申请列表
export function getCaptureList(params) {
  return request({
    url: `/carrier/capture/list`,
    method: 'get',
    params
  })
}

//删除载体收缴申请
export function deleteCapture(id) {
  return request({
    url: `/carrier/capture/${id}`,
    method: 'delete',
  })
}

//收缴申请_审批单撤回
export function postCaptureExamineWithdraw(data) {
  return request({
    url: `/carrier/capture/captureExamineWithdraw`,
    method: 'POST',
    data
  })
}

//获取载体收缴申请详细信息
export function getcaptureInfo(id) {
  return request({
    url: `/carrier/capture/${id}`,
    method: 'get',
  })
}

//审批管理_载体收繳_列表查询
export function postCaptureFlowList(data) {
  return request({
    url: `/carrier/capture/selectCaptureFlowList`,
    method: 'POST',
    data
  })
}

//审批管理_载体收繳_审批抄送记录查询
export function postCaptureFlowCopyToReccordList(data) {
  return request({
    url: `/carrier/capture/selectCaptureFlowCopyToReccordList`,
    method: 'POST',
    data
  })
}

//审批管理_载体收繳_审批历史记录查询
export function postCaptureFlowReccordList(data) {
  return request({
    url: `/carrier/capture/selectCaptureFlowReccordList`,
    method: 'POST',
    data
  })
}

//根据容器类型查询下拉列表:箱子：1，袋子：2
export function getSelectVesselTypeList(state) {
  return request({
    url: `/carrier/capture/selectVesselTypeList/${state}`,
    method: 'get',
    
  })
}