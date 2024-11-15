import request from '@/utils/request'

// 分页查询审批人所有待审批的借阅申请列表
export function getExamineList(query) {
  return request({
    url: '/carrier/borrow/examineList',
    method: 'get',
    params: query
  })
}

