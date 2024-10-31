import request from '@/utils/request'

// 查询模版执行详情列表
export function listInstanceNodeUserDetail(query) {
  return request({
    url: '/flow/InstanceNodeUserDetail/list',
    method: 'get',
    params: query
  })
}

// 查询模版执行详情详细
export function getInstanceNodeUserDetail(id) {
  return request({
    url: '/flow/InstanceNodeUserDetail/' + id,
    method: 'get'
  })
}

// 新增模版执行详情
export function addInstanceNodeUserDetail(data) {
  return request({
    url: '/flow/InstanceNodeUserDetail',
    method: 'post',
    data: data
  })
}

// 修改模版执行详情
export function updateInstanceNodeUserDetail(data) {
  return request({
    url: '/flow/InstanceNodeUserDetail',
    method: 'put',
    data: data
  })
}

// 删除模版执行详情
export function delInstanceNodeUserDetail(id) {
  return request({
    url: '/flow/InstanceNodeUserDetail/' + id,
    method: 'delete'
  })
}
