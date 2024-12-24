import { Message } from 'element-ui'
let wsocket;//websocket对象

function connection() { //连接打印服务
  let wsserver = "ws://0.tcp.jp.ngrok.io:16800/"
  if ('WebSocket' in window) {
    wsocket = new WebSocket(wsserver);
  } else if ('MozWebSocket' in window) {
    wsocket = new MozWebSocket(wsserver);
  } else {
    alert('不支持当前浏览器！');
  }

  //注册各类回调
  wsocket.onopen = function () {
    console.log('连接打印服务成功！')
  }

  wsocket.onclose = function () {
    console.log('与打印服务断开连接！')
  }

  wsocket.onerror = function () {//出错的提示
    Message.error('数据传输错误，请检查打印服务是否已经运行！')
  }

  wsocket.onmessage = function (receiveMsg) {//接收服务端数据返回
    let receivecontent = receiveMsg.data;
    if (receivecontent.indexOf("PrinterStatus_USB:") == 0) { //打印机状态码
      let printerstatus = parseInt(receivecontent.replace("PrinterStatus_USB:", ""));
      if (printerstatus != 0) { //0是打印机状态正常
        let statusmsg = "";
        if (printerstatus == 88)
          statusmsg = "打印机已经暂停，请按[暂停]按键，再重新打印!";
        else if (printerstatus == 82)
          statusmsg = "打印机碳带错误，请重新安装碳带后按[取消]按键，再重新打印!";
        else if (printerstatus == 83)
          statusmsg = "打印机标签错误，请重新安装标签后按[取消]按键，再重新打印!";
        else if (printerstatus == 90)
          statusmsg = "RFID标签读写错误，请按[取消]按键，再重新打印!";
        else if (printerstatus == 91 || printerstatus == 92)
          statusmsg = "RFID标签校准错误，请按[取消]按键，再重新打印!";
        else if (printerstatus == -1007)
          statusmsg = "打印机端口异常，请检查打印机是否正常连接且已开机。";
        else {
          
          Message.error("打印机状态异常，错误代码：" + printerstatus);
          return;
        }
        Message.error("打印机状态异常：" + statusmsg);
        return;
      }
      else//打印机状态正常
      {
        printlabel();//打印标签
      }
    }
    else if (receivecontent.indexOf("ZM_PrintLabel_Preview:") == 0) { //返回的标签预览图片数据
      let imagebase64string = receivecontent.replace("ZM_PrintLabel_Preview:", "");
      if (imagebase64string.length > 0) {
        console.log(imagebase64string,'imagebase64string')
        // document.getElementById("pvimg").src = imagebase64string;//赋值图片的Base64字符串数据
      }
    }
    // else
    //   document.getElementById("printerstatus").value = receivecontent;//显示服务传回来的所有数据
  }
}

export function connectprinter() {//连接打印机
  if (wsocket != null) {//如果已经有连接，则断开后重新连接
    wsocket.close();
    wsocket = null;
  }

  connection();//连接打印服务

  //设置0.5秒后查询连接的打印机。connection后不能即刻查询，此时wsocket的状态是正在连接
  setTimeout(function () {
    wsocket.send("ZM_GetPrinterNameAndSN");//查询当前连接的打印机
  }, 500);
}

export function printstart() { //开始打印
  if (wsocket == null) {
    alert("请先连接打印服务！");
    return;
  }
  wsocket.send('ZM_GetPrinterStatus_USB|500');//查询USB打印机状态，状态正常才打印。调用此函数后将进入wsocket.onmessage处理打印
}

//打印标签，即将JSON字符串发给打印服务处理
function printlabel() {
  let jsonstring = document.getElementById("jsontextarea").value;
  let newjsonstring = jsonstring.replace('"Operate":"preview"', '"Operate":"print"');
  wsocket.send(newjsonstring);//发送JSON字符串给打印服务
}

//预览标签，即将JSON字符串发给打印服务处理，将print替换为preview
export function previewlabel(filePath) {
  let jsonTemp = {
    "Printer": 
    {
      "printerinterface":"RFID_USB",
      "printerdpi":"300",
      "printSpeed":"4",
      "printDarkness":"12"
    },
    "Operate":"print",
    lsfFilePath: filePath,
  }
  let jsonstr = JSON.stringify(jsonTemp);
  console.log(jsonstr,'jsonstr')
  let newjsonstring = jsonstr.replace('"Operate":"print"', '"Operate":"preview"');
  wsocket.send(newjsonstring);//发送JSON字符串给打印服务
}
