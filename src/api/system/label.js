import request from '@/utils/request'


// 查询标签模板列表
export function getTemplateList(params) {
  return request({
    url: '/system/template/list',
    method: 'get',
    params
  })
}
// 新增标签模板
export function postTemplate(data) {
  return request({
    url: '/system/template/batchInsert',
    method: 'post',
    data
  })
}

// 查询载体-标签关联信息列表
export function getCarrierLabelList(params) {
  return request({
    url: '/system/label/getCarrierLabelList',
    method: 'get',
    params
  })
}

// 根据模版-载体信息重组json
export function getlabelJson(params) {
  return request({
    url: '/system/label/labelJson',
    method: 'get',
    params
  })
}




