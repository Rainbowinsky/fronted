import request from '@/utils/request'

// 查询流程模板列表
export function listTemplate(query) {
  return request({
    url: '/flow/template/list',
    method: 'get',
    params: query
  })
}

// 查询流程模板详细
export function getTemplate(id) {
  return request({
    url: '/flow/template/' + id,
    method: 'get'
  })
}

// 新增流程模板
export function addTemplate(data) {
  return request({
    url: '/flow/template',
    method: 'post',
    data: data
  })
}

// 修改流程模板
export function updateTemplate(data) {
  return request({
    url: '/flow/template',
    method: 'put',
    data: data
  })
}

// 删除流程模板
export function delTemplate(id) {
  return request({
    url: '/flow/template/' + id,
    method: 'delete'
  })
}

// 获取适用载体
export function getCarriers(params) {
  return request({
    url: '/flow/template/getCarriers',
    method: 'get',
    params
  })
}

// 获取适用人员
export function getDeptTree(params) {
  return request({
    url: '/flow/template/deptTree',
    method: 'get',
    params
  })
}

