import md5 from 'js-md5'
export default class Scoket {
  constructor(form, md5Key) {
    // url
    this.webScoketUrl = null;
    // webScoket实例
    this.wsObj = null;
    // 心跳 是否建立真正连接
    this.lockReconnect = null;
    // 60s一次
    this.timeout = 60 * 1000;
    // 心跳倒计时
    this.timeoutObj = null;
    this.serverTimeoutObj = null;
    // 重连定时器
    this.wsCreateHandler = null;
    // 存消息
    this.cacheMessage = [];
    // 重连传参
    this.form = form;
    this.md5Key = md5Key;
    this.eventCenter = new EventCenter()
    this.init();
  }
  /**
   * 初始化
   */
  init() {
    if (typeof (WebSocket) === 'undefined') {
      console.log('您的浏览器不支持WebSocket,无法获取数据')
      return false
    }
    let userInfo = JSON.parse(sessionStorage.userInfo)
    const host = window.location.host
    let encryption = md5(userInfo.userId + this.md5Key)
    if (process.env.NODE_ENV == "development") {
      //开发环境
      this.webScoketUrl = `ws://127.0.0.1:8182/websocket/${encryption}`
      // this.webScoketUrl = `ws://10.168.11.157:8182/websocket/${encryption}`
    } else {
      this.webScoketUrl = `ws://${host}/websocket/"${encryption}`
    }
    if (this.wsObj == null) {
      try {
        this.wsObj = new WebSocket(this.webScoketUrl)
        this._bindListeners()
      } catch (e) {
        // console.log('连接异常，开始重连')
        this.reconnect()
      }
    }
  }
  /**
   * 监听scoket
   */
  _bindListeners() {
    try {
      // 连接建立时触发
      this.wsObj.onopen = (event) => {

        this.onWsOpen(event)
        // 心跳
        this.startHeartbeat()
      }
      // 客户端接收服务端数据时触发
      this.wsObj.onmessage = (event) => {
        const data = event.data
        this.eventCenter.emit('msg', data)
        // 心跳
        this.startHeartbeat()
      }
      // 连接关闭时触发
      this.wsObj.onclose = (event) => {
        // console.log('onclose执行关闭事件')
        this.onWsClose(event)
      }
      // 通信发生错误时触发
      this.wsObj.onerror = (event) => {
        // console.log('onerror执行error事件,开始重连')
        this.reconnect(event)
      }
    } catch (err) {
      this.reconnect()
    }
  }

  /**
   * 心跳
   */
  startHeartbeat() {
    this.clearHeartBeat()
    this.timeoutObj = setTimeout(() => {
      try {
        wsObj.send(JSON.stringify(this.form))
      } catch (err) {
        // console.log('发送ping异常')
      }
      // 内嵌定时器 60s之内如果没有收到后台的消息，则认为是连接断开了，需要重连
      this.serverTimeoutObj = setTimeout(() => {
        this.reconnect()
      }, this.timeout)
    }, this.timeout)
  }
  /**
   * 清除
   */
  clearHeartBeat() {
    if (this.timeoutObj) {
      clearTimeout(this.timeoutObj)
      this.timeoutObj = null
    }
    if (this.serverTimeoutObj) {
      clearTimeout(this.serverTimeoutObj)
      this.serverTimeoutObj = null
    }
  }
  /**
   * 客户端与服务器端通信
   */
  onWsOpen() {
    // 添加状态判断，当为OPEN时，发送消息
    if (this.wsObj.readyState === this.wsObj.OPEN) { // wsObj.OPEN = 1
      // 发给后端的数据需要字符串化
      // console.log("socket连接成功-给服务端发送消息");
      this.wsObj.send(JSON.stringify(this.form))
    }
    if (this.wsObj.readyState === this.wsObj.CLOSED) { // wsObj.CLOSED = 3
      this.reconnect()
    }
  }
  /**
   * 重连
   */
  reconnect() {
    if (this.lockReconnect) {
      return
    }
    this.lockReconnect = true
    this.clearHeartBeat()
    // 没连接上 会一直重连，设置延迟避免请求过多
    this.wsCreateHandler && clearTimeout(this.wsCreateHandler)
    this.wsCreateHandler = setTimeout(() => {
      // console.log('重连...' + this.webScoketUrl)
      this.init()
      this.lockReconnect = false
      // console.log('重连完成')
    }, 3000)
  }
  onWsClose(event) {
    // e.code === 1000  表示正常关闭。 无论为何目的而创建, 该链接都已成功完成任务。
    // e.code !== 1000  表示非正常关闭。
    if (event && event.code !== 1000) {
      // console.log('非正常关闭')
      // 如果不是手动关闭，这里的重连会执行；如果调用了手动关闭函数，这里重连不会执行
      this.reconnect()
    }
  }
   // 订阅
  subscribe(eventName, cb) {
    console.log(eventName,'cb')
    this.eventCenter.on(eventName, cb)
  }
   // 取消订阅
  unsubscribe(eventName, cb) {
    this.eventCenter.off(eventName, cb)
  }
  /**
   * 手动关闭连接
   */
  closeWebsocket() {
    if (this.wsObj) {
      this.wsObj.close() // 关闭websocket
      this.wsObj.onclose() // 关闭websocket(如果上面的关闭不生效就加上这一条)
      // 关闭重连
      this.lockReconnect = true
      this.wsCreateHandler && clearTimeout(this.wsCreateHandler)
      // 关闭心跳检查
      this.clearHeartBeat()
      //关闭连接切让他为空
      this.wsObj = null
    }
  }
}
// 发布订阅者模式
class EventCenter {
  // 通过事件类型作为属性来管理不通的事件回调
  constructor() {
    this.eventStack = {}
  }
  on(eventName, cb) {
    const { eventStack } = this
    const eventValue = eventStack[eventName]
    eventValue ? eventValue.push(cb) : eventStack[eventName] = [cb]
  }

  once(eventName, cb) {

  }

  off(eventName) {
    const { eventStack } = this
    const eventValue = eventStack[eventName]

    if (!eventValue) return
    delete eventStack[eventName]
  }

  emit(eventName, data) {
    const { eventStack } = this
    const eventValue = eventStack[eventName]
    if (!eventValue) return
    (eventValue || []).forEach(eventCb => {
      eventCb(data)
    })
  }
}
