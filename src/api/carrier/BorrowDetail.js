import request from '@/utils/request'

// 查询载体借阅详情列表
export function listBorrowDetail(query) {
  return request({
    url: '/carrier/BorrowDetail/list',
    method: 'get',
    params: query
  })
}

// 查询载体借阅详情详细
export function getBorrowDetail(id) {
  return request({
    url: '/carrier/BorrowDetail/' + id,
    method: 'get'
  })
}

// 新增载体借阅详情
export function addBorrowDetail(data) {
  return request({
    url: '/carrier/BorrowDetail',
    method: 'post',
    data: data
  })
}

// 修改载体借阅详情
export function updateBorrowDetail(data) {
  return request({
    url: '/carrier/BorrowDetail',
    method: 'put',
    data: data
  })
}

// 删除载体借阅详情
export function delBorrowDetail(id) {
  return request({
    url: '/carrier/BorrowDetail/' + id,
    method: 'delete'
  })
}
