import request from '@/utils/request';

//获取钥匙状态
export function getKeyInfo() {
    return request({
        url: '/capture/lock/getKeyInfo',
        method: 'post',
    })
}

//初始化钥匙
export function initKey(params) {
    return request({
        url: '/capture/lock/initKey',
        method: 'post',
        params: params
    })
}

//录入锁id
export function addLockId(carrierId) {
    return request({
        url: `/capture/lock/addLockId/${carrierId}`,
        method: 'post',
    })
}

//分配开锁权限
export function addLockAuth(data) {
    return request({
        url: `/capture/lock/authorizeBox`,
        method: 'post',
        data: data
    })
}

//录入指纹
export function addFingerPrint(userId) {
    return request({
        url: `/capture/lock/addFingerPrint/${userId}`,
        method: 'post'
    })
}

//分配权限到钥匙
export function addFingerToKey(userId) {
    return request({
        url: `/capture/lock/addFingerToKey/${userId}`,
        method: 'post'
    })
}

export function initCarrier(carrierId, data) {
    return request({
        url: `/capture/lock/initCarrier`,
        method: 'post',
        data: data
    })
}

//读取钥匙记录
export function readLockRecord(data) {
    return request({
        url: `/capture/lock/readLockRecord`,
        method: 'post',
        params: data
    })
}

//设置钥匙模式

export function setOptMode(model) {
    return request({
        url: `/capture/lock/setKeyMode?model=${model}`,
        method: 'post',
    })
}

//读取钥匙模式
export function getKeyMode() {
    return request({
        url: `/capture/lock/getKeyMode`,
        method: 'get',
    })
}

//设置空白钥匙
export function setBlankKey() {
    return request({
        url: `/capture/lock/setBlankKey`,
        method: 'post',
    })
}

//事件钥匙
export function setReadKeyLock(data) {
    return request({
        url: `/capture/lock/setReadKey`,
        method: 'post',
        data: data
    })
}

//上传钥匙记录
export function setReadKey() {
    return request({
        url: `/capture/lock/uploadKeyRecord`,
        method: 'post'
    })
}

//打印容器编码
export function printCarrierCode(carrierId) {
    return request({
        url: `/capture/carrier/printCarrierCode/${carrierId}`,
        method: 'post',
    })
}

//写入rfid
export function rfidWritOne(data) {
    return request({
        url: '/capture/rfid/write-one',
        method: 'post',
        params: data
    })
}

//连接发卡器
export function rfidStatus() {
    return request({
        url: '/capture/rfid/status',
        method: 'post'
    })
}

//重置钥匙
export function changeKeyCenter() {
    return request({
        url: '/capture/lock/changeKeyCenter',
        method: 'post'
    })
}

//重置钥匙
export function initCarrierDestroy() {
    return request({
        url: '/capture/lock/initCarrierDestroy',
        method: 'post'
    })
}


//钥匙集合
export function getKeys() {
    return request({
        url: '/capture/lock/keys',
        method: 'post'
    })
}

//钥匙集合
export function getExit() {
    return request({
        url: '/capture/exit',
        method: 'post'
    })
}

//设置为读取锁号模式
export function setReadLock() {
    return request({
        url: '/capture/lock/setReadLock',
        method: 'post'
    })
}

//获取锁号
export function getLockId(time) {
    return request({
        url: '/capture/lock/getLockId',
        method: 'post',
        params: {
            time: time,
        }
    })
}

//上传锁号
export function addLockIdByList(id, data) {
    return request({
        url: '/capture/lock/addLockIdByList/' + id,
        method: 'post',
        data: data
    })
}
