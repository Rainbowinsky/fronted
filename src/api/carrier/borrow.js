import request from '@/utils/request'

// 查询借阅申请列表
export function listBorrow(query) {
  return request({
    url: '/carrier/borrow/list',
    method: 'get',
    params: query
  })
}

// 查询借阅申请详细
export function getBorrow(id) {
  return request({
    url: '/carrier/borrow/' + id,
    method: 'get'
  })
}

// 新增借阅申请
export function addBorrow(data) {
  return request({
    url: '/carrier/borrow',
    method: 'post',
    data: data
  })
}
// 借阅保存
export function postBorrowSave(data) {
  return request({
    url: '/carrier/borrow/save',
    method: 'post',
    data
  })
}

// 修改借阅申请
export function updateBorrow(data) {
  return request({
    url: '/carrier/borrow',
    method: 'put',
    data: data
  })
}

// 删除借阅申请
export function delBorrow(id) {
  return request({
    url: '/carrier/borrow/' + id,
    method: 'delete'
  })
}

// 领用列表
export function getBorrowingList(query) {
  return request({
    url: '/carrier/borrow/borrowingList',
    method: 'get',
    params: query
  })
}


// 借阅领用
export function postSubmitBorrowing(data) {
  return request({
    url: '/carrier/borrow/submitBorrowing',
    method: 'post',
    data,
  })
}

// 单个领用
export function postSubmitOneBorrowing(data) {
  return request({
    url: '/carrier/borrow/submitOneBorrowing',
    method: 'post',
    data,
  })
}


// 借阅归还领用日志
export function postBorrowLogLogs(data) {
  return request({
    url: '/carrier/borrowLog/logs',
    method: 'post',
    data,
  })
}

// 归还列表
export function getReturnList(query) {
  return request({
    url: '/carrier/borrow/returnList',
    method: 'get',
    params: query
  })
}

// 归还提交
export function postSubmitReturn(data) {
  return request({
    url: '/carrier/borrow/submitReturn',
    method: 'post',
    data,
  })
}

// 单个归还
export function postSubmitOneReturn(data) {
  return request({
    url: '/carrier/borrow/submitOneReturn',
    method: 'post',
    data,
  })
}


// 借阅记录列表
export function getLogReturnList(query) {
  return request({
    url: '/carrier/borrow/getReturnList',
    method: 'get',
    params: query
  })
}

// 借阅记录列表
export function getBorrowLogList(query) {
  return request({
    url: '/carrier/borrowLog/list',
    method: 'get',
    params: query
  })
}

// 借阅审批单撤回
export function getExamineRevoke(data) {
  return request({
    url: '/carrier/borrow/examineRevoke',
    method: 'POST',
    data
  })
}

// 借阅审批历史记录查询
export function getExamineBorrowRecords(params) {
  return request({
    url: '/carrier/borrow/examineBorrowRecords',
    method: 'get',
    params
  })
}

// 借阅审批历史记录查询
export function getExamineBorrowCopys(params) {
  return request({
    url: '/carrier/borrow/examineBorrowCopys',
    method: 'get',
    params
  })
}

// 获取区域及通道门树
export function getLocationIndoor() {
  return request({
    url: '/carrier/borrow/getLocationIndoor',
    method: 'get'
  })
}
