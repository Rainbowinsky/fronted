import request from '@/utils/request'

// 查询载体信息列表
export function listCarrierInfo(query) {
  return request({
    url: '/carrier/CarrierInfo/list',
    method: 'get',
    params: query
  })
}

// 查询载体信息列表
export function getCheckinList(query) {
  return request({
    url: '/carrier/checkin/list',
    method: 'get',
    params: query
  })
}

// 查询载体信息详细
export function getCarrierInfo(id) {
  return request({
    url: '/carrier/CarrierInfo/' + id,
    method: 'get'
  })
}

// 查询载体信息录入详细
export function getCarrierCheckin(id) {
  return request({
    url: '/carrier/checkin/' + id,
    method: 'get'
  })
}

// 新增载体信息
export function addCarrierInfo(data) {
  return request({
    url: '/carrier/CarrierInfo',
    method: 'post',
    data: data
  })
}

// 修改载体信息
export function updateCarrierInfo(data) {
  return request({
    url: '/carrier/CarrierInfo',
    method: 'put',
    data: data
  })
}

// 删除载体信息
export function delCarrierInfo(id) {
  return request({
    url: '/carrier/CarrierInfo/' + id,
    method: 'delete'
  })
}
// 查询柜格信息
export function getSelectCarrCabinet() {
  return request({
    url: '/carrier/CarrierInfo/selectCarrCabinetList',
    method: 'get'
  })
}
// 根据区域查询所属载体信息
export function getSelectAreaCarrCabinetList(data) {
  return request({
    url: '/carrier/CarrierInfo/selectAreaCarrCabinetList',
    method: 'post',
    data
  })
}

// 知悉范围载体列表
export function getScopeCarrier(params) {
  return request({
    url: '/carrier/CarrierInfo/scopeCarrier',
    method: 'get',
    params
  })
}

// 获取通道门
export function getOutDoors() {
  return request({
    url: '/carrier/InductionDoor/outDoors',
    method: 'get',
  })
}

// 申请撤回
export function postExamineWithdraw(data) {
  return request({
    url: '/carrier/checkin/examineWithdraw',
    method: 'post',
    data
  })
}

export function carrierBindEpc(id, epc,tid) {
  return request({
    url: '/carrier/CarrierInfo/bindEPC/' + id + "?epc=" + epc+"&tid="+tid,
    method: 'put'
  })
}
// 查询当前用户可以分配柜格信息
export function getSelectCellList(id) {
  return request({
    url: `/carrier/distribute/selectCellList/${id}`,
    method: 'get'
  })
}


// 查询统计
export function multiStatistics(data) {
  return request({
    url: `/carrier/CarrierInfo/multiStatistics`,
    method: 'post',
    params:data
  })
}
// 生成查询户籍化编码
export function mediumqueryRFID(id) {
  return request({
    url: `/carrier/CarrierInfo/generateCode/`+id,
    method: 'post',
  })
}

export function mediuregisterRfid(data) {
  return request({
    url:"/carrier/CarrierInfo/registerRfid",
    method:'post',
    data: data
  })
}



// 负责人载体列表
export function getResponsibleCarrier(params) {
  return request({
    url: '/carrier/CarrierInfo/getResponsibleCarrier',
    method: 'get',
    params
  })
}


// 持有人载体列表添加载体信息
export function getHolderCarrier(params) {
  return request({
    url: '/carrier/CarrierInfo/getHolderCarrier',
    method: 'get',
    params
  })
}


export function scopeList(params) {
  return request({
    url: '/carrier/CarrierInfo/scopeList',
    method: 'get',
    params
  })
}