import request from '@/utils/request'

// 查询知悉范围操作日志列表
export function listScopeOperLog(query) {
  return request({
    url: '/carrier/ScopeOperLog/list',
    method: 'get',
    params: query
  })
}

// 查询知悉范围操作日志详细
export function getScopeOperLog(id) {
  return request({
    url: '/carrier/ScopeOperLog/' + id,
    method: 'get'
  })
}

// 新增知悉范围操作日志
export function addScopeOperLog(data) {
  return request({
    url: '/carrier/ScopeOperLog',
    method: 'post',
    data: data
  })
}

// 修改知悉范围操作日志
export function updateScopeOperLog(data) {
  return request({
    url: '/carrier/ScopeOperLog',
    method: 'put',
    data: data
  })
}

// 删除知悉范围操作日志
export function delScopeOperLog(id) {
  return request({
    url: '/carrier/ScopeOperLog/' + id,
    method: 'delete'
  })
}
