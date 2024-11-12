import request from '@/utils/request'

// 查询模版执行详情列表
export function listInstance(query) {
  return request({
    url: '/flow/instance/list',
    method: 'get',
    params: query
  })
}

// 查询模版执行详情详细
export function getInstance(id) {
  return request({
    url: '/flow/instance/' + id,
    method: 'get'
  })
}

// 新增模版执行详情
export function addInstance(data) {
  return request({
    url: '/flow/instance',
    method: 'post',
    data: data
  })
}

// 修改模版执行详情
export function updateInstance(data) {
  return request({
    url: '/flow/instance',
    method: 'put',
    data: data
  })
}

// 删除模版执行详情
export function delInstance(id) {
  return request({
    url: '/flow/instance/' + id,
    method: 'delete'
  })
}

// 根据流程实例ID查询流程信息
export function getFlowInstanceId(id) {
  return request({
    url: `/flow/instance/selectFlowInstanceId?instanceId=${id}`,
    method: 'get'
  })
}

// 根据流程实例ID审批
export function postCheckExamine(data) {
  return request({
    url: `/carrier/checkin/checkExamine`,
    method: 'post',
    data,
  })
}
