import request from '@/utils/request'

// 查询任务节点详情列表
export function listInstanceNode(query) {
  return request({
    url: '/flow/InstanceNode/list',
    method: 'get',
    params: query
  })
}

// 查询任务节点详情详细
export function getInstanceNode(id) {
  return request({
    url: '/flow/InstanceNode/' + id,
    method: 'get'
  })
}

// 新增任务节点详情
export function addInstanceNode(data) {
  return request({
    url: '/flow/InstanceNode',
    method: 'post',
    data: data
  })
}

// 修改任务节点详情
export function updateInstanceNode(data) {
  return request({
    url: '/flow/InstanceNode',
    method: 'put',
    data: data
  })
}

// 删除任务节点详情
export function delInstanceNode(id) {
  return request({
    url: '/flow/InstanceNode/' + id,
    method: 'delete'
  })
}
