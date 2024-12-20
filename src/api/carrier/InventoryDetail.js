import request from '@/utils/request'

// 查询盘点详情列表
export function listInventoryDetail(query) {
  return request({
    url: '/carrier/InventoryDetail/list',
    method: 'get',
    params: query
  })
}

// 查询盘点详情详细
export function getInventoryDetail(id) {
  return request({
    url: '/carrier/InventoryDetail/' + id,
    method: 'get'
  })
}

// 新增盘点详情
export function addInventoryDetail(data) {
  return request({
    url: '/carrier/InventoryDetail',
    method: 'post',
    data: data
  })
}

// 修改盘点详情
export function updateInventoryDetail(data) {
  return request({
    url: '/carrier/InventoryDetail',
    method: 'put',
    data: data
  })
}

// 删除盘点详情
export function delInventoryDetail(id) {
  return request({
    url: '/carrier/InventoryDetail/' + id,
    method: 'delete'
  })
}

// 盘点-位置调整
export function postlocalhostAdjust(data) {
  return request({
    url: '/carrier/InventoryDetail/localhostAdjust',
    method: 'post',
    data
  })
}
