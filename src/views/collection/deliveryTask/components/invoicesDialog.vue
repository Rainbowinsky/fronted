<template>
  <div>
    <el-dialog
        title="单据详情"
        :visible.sync="dialogVisible"
        width="80%"
        @close="dialogVisible = false"
    >
      <div id="word" style="max-height:70vh;overflow-y:auto;">
        <el-descriptions
            border
            :column="4"
            :contentStyle="{ width: '200px' }"
            :labelStyle="{ width: '80px' }"
        >
          <el-descriptions-item label="送销单位">{{
              receiptsForm.unit
            }}
          </el-descriptions-item>
          <el-descriptions-item label="任务编号">{{
              receiptsForm.number || ""
            }}
          </el-descriptions-item>
          <el-descriptions-item label="操作人">{{
              receiptsForm.operator
            }}
          </el-descriptions-item>
          <el-descriptions-item label="时间">{{
              receiptsForm.date
            }}
          </el-descriptions-item>
          <el-descriptions-item label="任务备注">{{
              receiptsForm.remake
            }}
          </el-descriptions-item>
        </el-descriptions>
        <el-divider content-position="left">送销详情</el-divider>
        <div
            class="el-descriptions-box"
            v-for="(item, index) in receiptsForm.desCarrierList"
            :key="index"
        >
          <!-- 容器信息 -->
          <el-descriptions
              :contentStyle="{ width: '200px' }"
              :labelStyle="{ width: '80px' }"
              border
              :column="4"
          >
            <el-descriptions-item label="容器类型">{{
                item.containerTypeName
              }}
            </el-descriptions-item>
            <el-descriptions-item label="生产厂商">{{
                item.manufacturerName
              }}
            </el-descriptions-item>
            <el-descriptions-item label="容器编码">{{
                item.identifierCode
              }}
            </el-descriptions-item>
            <el-descriptions-item label="备注">{{
                item.remark
              }}
            </el-descriptions-item>
          </el-descriptions>
          <el-divider content-position="center" v-if="item.containerTypeName === '收缴箱'">存储载体</el-divider>
          <!-- 载体信息 -->
          <TableComp
              v-if="item.containerTypeName === '收缴箱'"
              :columnList="columnList"
              :tableData="item.desCarrierDetailsList"
          >
          </TableComp>
        </div>

        <el-divider/>
        <div>
          <p class="totalP">
            <span>合计:</span>
            <span id="totalP"></span>
          </p>
        </div>
      </div>
      <span slot="footer">
        <el-button @click="dialogVisible = false" size="mini">取消</el-button>
        <!-- <el-button type="primary" plain @click="sendDocuments"
          >发送单据</el-button
        > -->
        <el-button type="primary" plain @click="exportWords" size="mini"
        >导出为文档</el-button
        >
        <el-button type="primary" plain @click="wirtleCd" size="mini">导出为加密文件</el-button>
        <el-button type="primary" plain @click="exportExcel" size="mini">导出excel</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import {receipt, printCD, sendReceipt, printReceipt} from "@/api/deliveryTask";
import moment from "moment";
import {exportWord} from "@/utils/exportWord.js";

export default {
  data() {
    return {
      dialogVisible: false,
      receiptsForm: {},
      columnList: {
        border: true,
        simple: [
          {
            type: "index",
            label: "序号",
            width: "55",
          },
          {
            prop: "rfid",
            label: "RFID",
          },
          {
            prop: "typeName",
            label: "载体类型",
          },
          {
            prop: "typeUnitName",
            label: "载体单位",
          },
          {
            prop: "mediaName",
            label: "载体名称",
          },
          {
            prop: "docNumber",
            label: "文号",
          },
          {
            prop: "originalName",
            label: "是否原件",
          },
          {
            prop: "equSerialNumber",
            label: "设备序列号",
          },
          {
            prop: "securityLevelName",
            label: "密级",
          },
          // {
          //   prop: "baomiStartTime",
          //   label: "保密开始时间",
          //   width: 200,
          // },
          // {
          //   prop: "baomiPeriod",
          //   label: "保密期限",
          // },
          {
            prop: "confiscationTime",
            label: "收缴时间",
            width: 200,
          },
          {
            prop: "remark",
            label: "载体备注",
          },
          {
            prop: "quantity",
            label: "份数",
          },
        ],
      },
    };
  },
  methods: {
    // 下载word模板（无用）
    exportToWord() {
      let header =
          "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
          "xmlns:w='urn:schemas-microsoft-com:office:word' " +
          "xmlns='http://www.w3.org/TR/REC-html40'>" +
          "<head><meta charset='utf-8'><title>Export HTML to Word Document with JavaScript</title></head><body>123";
      let footer = "</body></html>";
      let sourceHTML =
          header + document.getElementById("word").innerHTML + footer;

      let source =
          "data:application/vnd.ms-word;charset=utf-8," +
          encodeURIComponent(sourceHTML);
      let fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = "审核文章.docx";
      fileDownload.click();
      document.body.removeChild(fileDownload);
    },
    exportWords() {
      printReceipt({id: this.receiptsForm.id}).then(res => {
        if (res.code === 200) {
          this.receiptsForm.total = this.receiptsForm.total.replace(new RegExp("</br>", "g"), "  ")
          let data = this.receiptsForm;
          let flage = this.receiptsForm.desCarrierList.some(item => {
            return item.containerTypeName === '收缴箱'
          })
          exportWord(flage ? "/static/documentTemplate.docx" : "/static/documentTemplate1.docx", data, "送销任务单据.docx");
        }
      })

    },
    // 发送单据
    sendDocuments() {
      sendReceipt({id: this.receiptsForm.id}).then((res) => {
        if (res.code === 200) {
          this.$message({
            message: "单据发送成功",
            type: "success",
          });
        }
      });
    },
    // 刻录光盘
    wirtleCd() {
      this.download('capture/delivery/printCD', {id: this.receiptsForm.id}, this.receiptsForm.number + `.hsdr`)
      // printCD({ id: this.receiptsForm.id }).then((res) => {
      //   if (res.code === 200) {
      //     this.$message({
      //       message: "单据刻录光盘成功",
      //       type: "success",
      //     });
      //   }
      // });
    },
    //导出excel
    exportExcel() {
      this.download('capture/delivery/export-excel/' + this.receiptsForm.id, {}, this.receiptsForm.number + `.xlsx`)
    },
    // 格式化时间
    formatMoment(e) {
      return e ? moment(e).format("YYYY-MM-DD") : "";
    },
    // 打开弹窗
    openDialog(row) {
      receipt({id: row.id}).then((res) => {
        for (let item in res.data) {
          if (res.data[item] === null) {
            res.data[item] = "";
          }
        }
        res.data.desCarrierList.forEach((item) => {
          for (let it in item) {
            if (item[it] === null) {
              item[it] = "";
            }
          }
          item.desCarrierDetailsList.forEach((it) => {
            for (let its in it) {
              if (it[its] === null) {
                it[its] = "";
              }
            }
          });
        });
        res.data.total = res.data.total.replace(new RegExp("\n", "g"), " ")
        res.data.total = res.data.total.replace("合计：", "");

        this.receiptsForm = res.data;
        this.dialogVisible = true;
        this.$nextTick(() => {
          document.getElementById("totalP").innerHTML = res.data.total;
        });
      });
    },
  },
};
</script>
<style scoped>
.el-descriptions-box {
  border: 1px solid #dcdfe6;
  padding: 10px;
  margin-bottom: 10px;
}

.totalP {
  display: flex;
}

</style>
