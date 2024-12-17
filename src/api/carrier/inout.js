import request from '@/utils/request'

// 查询载体出入申请列表
export function listInout(query) {
  return request({
    url: '/carrier/inout/list',
    method: 'get',
    params: query
  })
}

// 查询载体出入申请详细
export function getInout(id) {
  return request({
    url: '/carrier/inout/' + id,
    method: 'get'
  })
}

// 新增载体出入申请
export function addInout(data) {
  return request({
    url: '/carrier/inout',
    method: 'post',
    data: data
  })
}

// 修改载体出入申请
export function updateInout(data) {
  return request({
    url: '/carrier/inout',
    method: 'put',
    data: data
  })
}

// 删除载体出入申请
export function delInout(id) {
  return request({
    url: '/carrier/inout/' + id,
    method: 'delete'
  })
}

// 审批列表
export function getExamineInoutList(params) {
  return request({
    url: '/carrier/inout/examineInoutList',
    method: 'get',
    params
  })
}


// 分页查询领用列表
export function getSelectUsingList(params) {
  return request({
    url: '/carrier/inout/selectUsingList',
    method: 'get',
    params
  })
}

// 单个领用
export function postSubmitOneUsing(data) {
  return request({
    url: '/carrier/inout/submitOneUsing',
    method: 'post',
    data
  })
}

// 批量领用
export function postSubmitUsing(data) {
  return request({
    url: '/carrier/inout/submitUsing',
    method: 'post',
    data
  })
}

// 审批单撤回
export function postExamineRevoke(data) {
  return request({
    url: '/carrier/inout/examineRevoke',
    method: 'post',
    data
  })
}

// 借阅出入历史记录查询
export function getExamineInoutRecords(params) {
  return request({
    url: '/carrier/inout/examineInoutRecords',
    method: 'get',
    params
  })
}

// 借阅出入抄送历史记录查询
export function getExamineInoutCopys(params) {
  return request({
    url: '/carrier/inout/examineInoutCopys',
    method: 'get',
    params
  })
}

