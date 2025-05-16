import request from "@/utils/request";

export function printQrCode(data) {
  return request({
    url: `/capture/print/qrcode`,
    method: 'post',
    data:data
  })
}
