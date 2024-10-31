import request from '@/utils/request'

// 查询人员关联流程模版列表
export function listUserTemplate(query) {
  return request({
    url: '/flow/UserTemplate/list',
    method: 'get',
    params: query
  })
}

// 查询人员关联流程模版详细
export function getUserTemplate(id) {
  return request({
    url: '/flow/UserTemplate/' + id,
    method: 'get'
  })
}

// 新增人员关联流程模版
export function addUserTemplate(data) {
  return request({
    url: '/flow/UserTemplate',
    method: 'post',
    data: data
  })
}

// 修改人员关联流程模版
export function updateUserTemplate(data) {
  return request({
    url: '/flow/UserTemplate',
    method: 'put',
    data: data
  })
}

// 删除人员关联流程模版
export function delUserTemplate(id) {
  return request({
    url: '/flow/UserTemplate/' + id,
    method: 'delete'
  })
}
