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
