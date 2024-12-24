import request from '@/utils/request'

// 查询盘点任务列表
export function listInventory(query) {
  return request({
    url: '/carrier/inventory/list',
    method: 'get',
    params: query
  })
}

// 查询盘点任务详细
export function getInventory(id) {
  return request({
    url: '/carrier/inventory/' + id,
    method: 'get'
  })
}

// 新增盘点任务
export function addInventory(data) {
  return request({
    url: '/carrier/inventory',
    method: 'post',
    data: data
  })
}

// 修改盘点任务
export function updateInventory(data) {
  return request({
    url: '/carrier/inventory',
    method: 'put',
    data
  })
}

// 删除盘点任务
export function delInventory(id) {
  return request({
    url: '/carrier/inventory/' + id,
    method: 'delete'
  })
}

// 盘点修改载体状态
export function postCarrierStatus(data) {
  return request({
    url: '/carrier/CarrierInfo/inventoryEditCarrierStatus',
    method: 'post',
    data
  })
}

// 手动盘点
export function getSelectResultPrint(id) {
  return request({
    url: '/carrier/inventory/selectResultPrint/'+id,
    method: 'get',
  })
}

// 盘点任务_开始盘点
export function getStartInventory(id) {
  return request({
    url: `/carrier/inventory/startInventory/${id}`,
    method: 'get',
  })
}

// 盘点任务_结束盘点
export function postStopInventory(data) {
  return request({
    url: '/carrier/inventory/stopInventory',
    method: 'post',
    data
  })
}

// 盘点任务_自动盘点柜子下发任务
export function getStartInventoryCabinet(id) {
  return request({
    url: `/carrier/inventory/startInventoryCabinet/${id}`,
    method: 'get',
  })
}
