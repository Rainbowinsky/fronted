import request from '@/utils/request'

// 查询柜格列表
export function listCabinetItem(query) {
  return request({
    url: '/carrier/CabinetItem/list',
    method: 'get',
    params: query
  })
}

// 查询柜格详细
export function getCabinetItem(id) {
  return request({
    url: '/carrier/CabinetItem/' + id,
    method: 'get'
  })
}

// 新增柜格
export function addCabinetItem(data) {
  return request({
    url: '/carrier/CabinetItem',
    method: 'post',
    data: data
  })
}

// 修改柜格
export function updateCabinetItem(data) {
  return request({
    url: '/carrier/CabinetItem',
    method: 'put',
    data: data
  })
}

// 删除柜格
export function delCabinetItem(id) {
  return request({
    url: '/carrier/CabinetItem/' + id,
    method: 'delete'
  })
}

//分配权限
export function addCabinetAuth(data) {
  return request({
    url: '/system/authorization/addCabinetAuth',
    method: 'post',
    data: data
  })
}

export function getNormalCabinetAuth(id) {
  return request({
    url: '/system/authorization/getNormalCabinetAuth/' + id,
    method: 'get',
  })
}

export function getExpireCabinetAuth(id) {
  return request({
    url: '/system/authorization/getExpireCabinetAuth/' + id,
    method: 'get',
  })
}

//柜体监测
export function cabinetDetection(id) {
  return request({
    url: '/carrier/CabinetItem/cabinetDetection/' + id,
    method: 'get',
  })
}

//柜格监测
export function cabinetItemDetection(params) {
  return request({
    url: '/carrier/CabinetItem/cabinetItemDetection',
    method: 'get',
    params:params
  })
}

//获取柜格文件列表详情
export function getCarriers(id,query) {
  return request({
    url: '/carrier/CabinetItem/getCarriers/' + id,
    method: 'get',
    params: query
  })
}

//获取在位柜定时任务
export function carrCabinetTask(query){
  return request({
    url: '/carr/CarrCabinetTask/list',
    method: 'get',
    params: query
  })
}

export function addCarrCabinetTask(data){
  return request({
    url: '/carr/CarrCabinetTask',
    method: 'post',
    data: data
  })
}

export function deleteCarrCabinetTask(id){
  return request({
    url: '/carr/CarrCabinetTask/' +id,
    method: 'delete',
  })
}


export function getCabinetCheckInfoList(query){
  return request({
    url: '/carrier/CabinetItem/getCabinetCheckInfoList',
    method: 'get',
    params: query
  })
}



