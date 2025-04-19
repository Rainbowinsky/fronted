import request from '@/utils/request'

// 查询通道门列表
export function listInductionDoor(query) {
  return request({
    url: '/carrier/InductionDoor/list',
    method: 'get',
    params: query
  })
}

// 查询通道门详细
export function getInductionDoor(id) {
  return request({
    url: '/carrier/InductionDoor/' + id,
    method: 'get'
  })
}

// 新增通道门
export function addInductionDoor(data) {
  return request({
    url: '/carrier/InductionDoor',
    method: 'post',
    data: data
  })
}

// 修改通道门
export function updateInductionDoor(data) {
  return request({
    url: '/carrier/InductionDoor',
    method: 'put',
    data: data
  })
}

// 删除通道门
export function delInductionDoor(id) {
  return request({
    url: '/carrier/InductionDoor/' + id,
    method: 'delete'
  })
}
// 查询摄像头
export function selectLocationCameraList(locationId) {
  return request({
    url: `/carrier/camera/selectLocationCameraList/${locationId}`,
    method: 'get'
  })
}
// 查询绑定摄像头
export function getCameraListByCabinetId(locationId) {
  return request({
    url: `/carrier/InductionDoor/getCameraListByIndoorId/${locationId}`,
    method: 'get'
  })
}
// 绑定摄像头
export function connectionCamera(data) {
  return request({
    url: `/carrier/cabinet/connectionCamera`,
    method: 'post',
    data
  })
}
//处理通道门告警信息
export function handleAlarmLog(id, result) {
  return request({
    method:"POST",
    url:`/carrier/CarrierOperationLog/handleAlarmLog/${id}`,
    params:{
      result: result
    }
  })
}
