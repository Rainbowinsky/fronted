import request from '@/utils/request'

// 查询在位柜列表
export function listCabinet(query) {
  return request({
    url: '/carrier/cabinet/list',
    method: 'get',
    params: query
  })
}

// 查询在位柜详细
export function getCabinet(id) {
  return request({
    url: '/carrier/cabinet/' + id,
    method: 'get'
  })
}

// 新增在位柜
export function addCabinet(data) {
  return request({
    url: '/carrier/cabinet',
    method: 'post',
    data: data
  })
}

// 修改在位柜
export function updateCabinet(data) {
  return request({
    url: '/carrier/cabinet',
    method: 'put',
    data: data
  })
}

// 删除在位柜
export function delCabinet(id) {
  return request({
    url: '/carrier/cabinet/' + id,
    method: 'delete'
  })
}
