import request from '@/utils/request'

// 分页查询审批人所有待审批的借阅申请列表
export function getExamineList(query) {
  return request({
    url: '/carrier/borrow/examineList',
    method: 'get',
    params: query
  })
}


// 载体分发审批
export function postDistributeExamine(data) {
  return request({
    url: '/carrier/distribute/distributeExamine',
    method: 'post',
    data,
  })
}

// 载体申请审批
export function postCarrierCheckExamine(data) {
  return request({
    url: '/carrier/borrow/checkExamine',
    method: 'post',
    data,
  })
}

// 载体出入审批
export function postInoutCheckExamine(data) {
  return request({
    url: '/carrier/inout/checkExamine',
    method: 'post',
    data,
  })
}

// 销毁申请_根据流程实例ID审批
export function postDestructionExamine(data) {
  return request({
    url: '/carrier/destruction/destructionExamine',
    method: 'post',
    data,
  })
}

//收缴申请_根据流程实例ID审批
export function postCaptureExamine(data) {
  return request({
    url: `/carrier/capture/captureExamine`,
    method: 'POST',
    data
  })
}




