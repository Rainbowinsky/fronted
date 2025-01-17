import request from '@/utils/request'

// 列表
export function getList(params) {
  return request({
    url: '/carrier/CarrierOperationLog/pages',
    method: 'post',
    params: params
  })
}
