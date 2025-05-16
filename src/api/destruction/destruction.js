import request from '@/utils/request'

// 查询销毁申请列表
export function listDestruction(query) {
  return request({
    url: '/destruction/destruction/list',
    method: 'get',
    params: query
  })
}

// 查询销毁申请详细
export function getDestruction(id) {
  return request({
    url: '/destruction/destruction/' + id,
    method: 'get'
  })
}

// 新增销毁申请
export function addDestruction(data) {
  return request({
    url: '/destruction/destruction',
    method: 'post',
    data: data
  })
}

// 修改销毁申请
export function updateDestruction(data) {
  return request({
    url: '/destruction/destruction',
    method: 'put',
    data: data
  })
}

// 删除销毁申请
export function delDestruction(id) {
  return request({
    url: '/destruction/destruction/' + id,
    method: 'delete'
  })
}

// 销毁操作
export function postUseDestruction(data) {
  return request({
    url: '/carrier/destruction/useDestruction',
    method: 'post',
    data,
  })
}

// 上传销毁凭证
export function postEditFileUrl(data) {
  return request({
    url: '/carrier/destruction/editFileUrl',
    method: 'post',
    data,
  })
}

// 载体销毁审批列表
export function postSelectDestructionFlowList(data) {
  return request({
    url: '/carrier/destruction/selectDestructionFlowList',
    method: 'post',
    data,
  })
}

// 审批管理_载体销毁_审批历史记录查询
export function postDestructionFlowReccordList(data) {
  return request({
    url: '/carrier/destruction/selectDestructionFlowReccordList',
    method: 'post',
    data,
  })
}

// 审批管理_载体销毁_审批抄送记录查询
export function postDestructionFlowCopyToReccordList(data) {
  return request({
    url: '/carrier/destruction/selectDestructionFlowCopyToReccordList',
    method: 'post',
    data,
  })
}

