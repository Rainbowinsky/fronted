import request from '@/utils/request'

// 查询载体分发申请列表
export function listDistribute(data) {
  return request({
    url: '/carrier/distribute/list',
    method: 'post',
    params:data
  })
}

// 查询载体分发申请列表
export function postDistributeFlowList(data) {
  return request({
    url: '/carrier/distribute/selectDistributeFlowList',
    method: 'post',
    params:data
  })
}

// 查询载体分发申请详细
export function getDistribute(id) {
  return request({
    url: '/carrier/distribute/' + id,
    method: 'get'
  })
}

// 新增载体分发申请
export function addDistribute(data) {
  return request({
    url: '/carrier/distribute',
    method: 'post',
    data: data
  })
}

// 修改载体分发申请
export function updateDistribute(data) {
  return request({
    url: '/carrier/distribute',
    method: 'put',
    data: data
  })
}

// 删除载体分发申请
export function delDistribute(id) {
  return request({
    url: '/carrier/distribute/' + id,
    method: 'delete'
  })
}

// 分发操作_领用
export function postUseDistribute(data) {
  return request({
    url: '/carrier/distribute/useDistribute',
    method: 'post',
    data
  })
}

// 分发申请_审批单撤回
export function postDistributeExamineWithdraw(data) {
  return request({
    url: '/carrier/distribute/distributeExamineWithdraw',
    method: 'post',
    data
  })
}

// 审批管理_载体分发_审批历史记录查询
export function postDistributeFlowReccordList(data) {
  return request({
    url: '/carrier/distribute/selectDistributeFlowReccordList',
    method: 'post',
    params:data
  })
}

// 审批管理_载体分发_审批抄送记录查询
export function getDistributeFlowCopyToReccordList(data) {
  return request({
    url: '/carrier/distribute/selectDistributeFlowCopyToReccordList',
    method: 'post',
    data
  })
}
