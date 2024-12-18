import request from '@/utils/request'

// 查询载体登记申请列表
export function listCheckin(query) {
  return request({
    url: '/carrier/checkin/list',
    method: 'get',
    params: query
  })
}

// 查询载体登记申请详细
export function getCheckin(id) {
  return request({
    url: '/carrier/checkin/' + id,
    method: 'get'
  })
}

// 查询载体登记申请列表
export function getSelectCarrCheckinFlowList(query) {
  return request({
    url: '/carrier/checkin/selectCarrCheckinFlowList',
    method: 'get',
    params: query
  })
}

// 新增载体登记申请
export function addCheckin(data) {
  return request({
    url: '/carrier/checkin',
    method: 'post',
    data: data
  })
}

// 修改载体登记申请
export function updateCheckin(data) {
  return request({
    url: '/carrier/checkin',
    method: 'put',
    data: data
  })
}

// 删除载体登记申请
export function delCheckin(id) {
  return request({
    url: '/carrier/checkin/' + id,
    method: 'delete'
  })
}

// 查询载体登记记录列表
export function listCheckinRecords(query) {
  return request({
    url: '/carrier/checkin/records',
    method: 'get',
    params: query
  })
}

// 查询载体审核记录
export function getCarrCheckinFlowReccordList(query) {
  return request({
    url: '/carrier/checkin/selectCarrCheckinFlowReccordList',
    method: 'get',
    params: query
  })
}

// 查询载体审核抄送列表记录
export function getCarrCheckinCopyToReccordList(query) {
  return request({
    url: '/carrier/checkin/selectCarrCheckinCopyToReccordList',
    method: 'get',
    params: query
  })
}

