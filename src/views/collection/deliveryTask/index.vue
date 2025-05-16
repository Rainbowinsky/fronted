<template>
  <div class="app-container home">
    <TableComp  :columnList="columnList" :tableData="tableData" v-loading="loading">
      <!-- 头部按钮 -->
      <template slot="header">

        <el-row type="flex" justify="space-between">
          <el-button type="primary" size="mini" plain @click="openopen('scheduledForDisposal')">新建送销任务</el-button>
          <el-button type="primary" size="small" @click="help = true"
            >帮助</el-button
          >
        </el-row>
        <el-switch v-model="displayCancel" active-text="显示已完成和已撤销任务历史记录" style="margin: 15px 0" @change="getLists()">
        </el-switch>
      </template>
      <!-- 嵌入 送销内容表格头部 -->
      <template slot="content" scope="{scope}">
        <span v-html="scope.row.content"></span>
      </template>

      <!-- 嵌入 状态表格头部 -->
      <template slot="statusName" scope="{scope}">
        <el-popover  placement="bottom" trigger="click">
          <el-select @clear="onSubmit" clearable @change="onSubmit" class="inline-input" v-model="queryParams.status" placeholder="请选择状态">
            <el-option v-for="item in statusOption" :key="item.code" :label="item.info" :value="item.code">
              </el-option>
            </el-select>
          <p slot="reference">
            状态
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 开始时间表格头部 -->
      <template slot="createTime" scope="{scope}">
        <el-popover clearable placement="bottom" trigger="click">
          <el-date-picker @clear="onSubmit" @change="onSubmit" v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
              range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
          <p slot="reference">
            开始时间
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 备注嵌入 -->
      <template slot="remark" scope="{scope}">
        <div class="storageCarrier">
          <el-input :autosize="{ minRows: 1, maxRows: 6 }" type="textarea" v-model="scope.row.remark" @change="tableblue2(scope.row, '备注修改成功')"></el-input>
        </div>
      </template>
      <!-- 操作嵌入 -->
      <template slot="action" scope="{scope}" >
        <el-button type="primary" size="mini" @click="invoices(scope.row)">单据</el-button>
        <el-button type="info" size="mini" @click="accomplish(scope.row)" v-if="!['cancelled', 'completed'].includes(scope.row.status)">完成</el-button>
        <el-button type="success" size="mini" @click="revocation(scope.row)" v-if="!['cancelled', 'completed'].includes(scope.row.status)">撤销</el-button>
      </template>
    </TableComp>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getLists" />
    <invoicesDialog ref="invoicesDialog"></invoicesDialog>

    <!-- 新建送销任务-->
    <el-dialog :close-on-click-modal="false" title="新建送销任务" :visible.sync="open3" width="80%" append-to-body>
      <TableComp :columnList="columnList2" :tableData="tableData2" @handleSelectionChange="handleSelectionChange">
      </TableComp>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="jumpContainer">确 定</el-button>
        <el-button @click="open3 = false">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 撤销任务弹窗-->
    <el-dialog :close-on-click-modal="false" title="撤销任务" :visible.sync="open4" width="30%" append-to-body>
      <p class="warnp">
        <i class="el-icon-warning warnSpan"></i>
        <span>{{ dialogTitle }}</span>
      </p>

      <el-form ref="revocationForm" :model="repealFrom" :rules="repealRules" label-width="80px">
        <el-form-item label="撤销原因" prop="reason">
          <el-input v-model="repealFrom.reason" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="open4 = false">取 消</el-button>
        <el-button type="primary" @click="sumitRevocation">确认撤销</el-button>
      </span>
    </el-dialog>
    <!-- 完成任务 上传回执单弹窗-->
    <el-dialog :close-on-click-modal="false" title="请上传回执单照片" :visible.sync="open5" width="30%" append-to-body>
      <!-- <p class="warnp" v-show="dialogTitle">
        <i class="el-icon-warning warnSpan"></i>
        <span>{{dialogTitle}}</span>
      </p> -->
      <el-upload list-type="picture-card" class="avatar-uploader" :action="actionUrl" :headers="headers" :on-success="handleUploadSuccess"
        :before-upload="beforeAvatarUpload" name="file" :on-preview="handlePictureCardPreview">
        <img v-if="imageUrl" :src="imageUrl" class="avatar-uploader" :style="imageStyle" />
        <i class="el-icon-plus avatar-uploader-icon"></i>
        <div slot="tip" class="el-upload__tip">只能上传jpg/png文件</div>
      </el-upload>
      <el-image
      style="width: 20px;height: 20px;"
        v-if="imageUrl" :src="imageUrl"
        :preview-src-list="[imageUrl]">
      </el-image>
      <span slot="footer" class="dialog-footer">
        <el-button @click="open5 = false" size="mini">取 消</el-button>
        <el-button type="primary" plain @click="sumitAccomplish(false)" size="mini">跳过</el-button>
        <el-button type="primary" @click="sumitAccomplish(true)" size="mini">确定完成任务</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="dialogVisiblePrew">
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>
    <!-- 帮助 -->
    <el-dialog
      :close-on-click-modal="false"
      title="帮助"
      :visible.sync="help"
      width="80%"
      append-to-body
    >
      <ul style="height: 60vh; overflow-y: auto; padding-right: 20px">
        <li v-for="(item, index) in helpList" :key="index">
          <p>
            点击
            <el-link
              :underline="false"
              style="margin-bottom: 3px"
              type="primary"
              >{{ item.btnTitle }}</el-link
            >按钮,
            {{ item.title }}
          </p>
          <el-image
            class="helpImage"
            :src="item.imgUrl"
            :preview-src-list="[item.imgUrl]">
          </el-image>
          <!-- <img class="helpImage"  alt="" /> -->
          <el-divider></el-divider>
        </li>
      </ul>
    </el-dialog>
  </div>
</template>
<script>
import Cookies from "js-cookie";

let uploadUrl = ""

if(process.env.NODE_ENV === 'development'){
  uploadUrl ="http://127.0.0.1:8182/common/upload"
}else{
  // var fs = require("fs");
  // const path = require('path')
  // const BASEURL = fs.readFileSync(
  // 	path.join(__dirname, "./static/api.json"),
  // 	"utf8",
  // 	(err, data) => {
  // 		if (err) {
  // 			console.log("asynchronous-reply", "读取失败");
  // 		}
  // 	}
  // );
  uploadUrl =`/prod-api/common/upload`
}

import invoicesDialog from "./components/invoicesDialog.vue";
import { carrierlist, enumscarrierStatus, deliveryadd, } from "@/api/capture";
import { queryDeliveryStatus, getList, checkDocument, revokeTask, completeTask,deliveryremark } from "@/api/deliveryTask";
import { getToken } from "@/utils/auth";

import moment from "moment";
// const uploadUrl = process.env.NODE_ENV === 'development' ? "/dev-api/files/upload" : `${JSON.parse(BASEURL).baseApi}/files/upload`
export default {
  name:'deliveryTask',
  data() {
    return {
      dialogImageUrl:"",
      dialogVisiblePrew:false,
      helpList: [
        {
          btnTitle: "生成送销任务",
          title: "勾选需生成送销任务的容器，点击确定，可快速生成送销任务",
          imgUrl: require("@/assets/images/help/deliveryTask/inUsePlan.jpg"),
        },
        {
          btnTitle: "显示已完成和已撤销任务历史记录",
          title: "可在列表显示已完成和已撤销任务历史记录",
          imgUrl: require("@/assets/images/help/deliveryTask/planIng.jpg"),
        },
        {
          btnTitle: "单据",
          title: "可显示单据详情",
          imgUrl: require("@/assets/images/help/deliveryTask/detail.jpg"),
        },
        {
          btnTitle: "刻录光盘",
          title: "可将整体数据，刻录进光盘。",
          imgUrl: require("@/assets/images/help/deliveryTask/imprints.jpg"),
        },
        {
          btnTitle: "打印单据",
          title: "可将单据导出成word,自行选择打印或者不打印",
          imgUrl: require("@/assets/images/help/deliveryTask/print.jpg"),
        },
        {
          btnTitle: "撤销",
          title: "可撤销正在执行中的任务并可填写撤销原因",
          imgUrl: require("@/assets/images/help/deliveryTask/backplan.jpg"),
        },
        {
          btnTitle: "完成",
          title: "可上传单据并确认完成任务",
          imgUrl: require("@/assets/images/help/deliveryTask/finish.jpg"),
        },
      ],
      help: false,
      actionUrl: uploadUrl,
      receiptId: "",
      headers: {
        Authorization: "Bearer " + getToken()
      },
      dialogTitle: "",
      loading: false,
      imageUrl: "",
      repealRules: {
        reason: [
          { required: true, message: "请填写撤销原因", trigger: "blur" },
        ],
      },
      repealFrom: {},
      open5: false,
      open4: false,
      open3: false,
      tableData2: [],
      // 状态下拉框
      statusOption: [],
      // 日期范围
      dateRange: [],
      displayCancel: false,
      columnList2: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            prop: "containerTypeName",
            label: "容器类型",
            width: 80,
          },
          {
            prop: "manufacturerName",
            label: "生产厂商",
            width: 80,
          },
          {
            prop: "identifierCode",
            label: "容器编码",
          },

          {
            prop: "statusName",
            label: "状态",
            width: 80,
          },
          {
            prop: "statusStartTime",
            label: "状态开始时间",
            formatter: function (row, column) {
              return moment(row.statusStartTime).format("YYYY-MM-DD");
            },
          },
          {
            prop: "prop7",
            label: "存储载体",
            width: 80,
          },
          {
            prop: "tempNo",
            label: "临时编号",
          },
          {
            prop: "remark",
            label: "备注",
          },
        ],
      },
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        startDate: null,
        endDate: null
      },
      total: 0,
      elRadio: "",
      tableData: [],
      columnList: {
        simple: [
          {
            type: "index",
            label: "序号",
            width: "55",
          },
          {
            prop: "number",
            label: "任务编号",
            width: 100,
          },
          {
            prop: "createTime",
            label: "开始时间",
            width: 180,
            // sortable: true,
            formatter: function (row, column) {
              return moment(row.statusStartTime).format("YYYY-MM-DD");
            },
          },
          {
            prop: "createBy",
            label: "发起人",
            width: 65,
          },
          {
            prop: "statusName",
            label: "状态",
          },
          {
            prop: "finishDate",
            label: "结束时间",
            formatter: function (row, column) {
              return row.finishDate ? moment(row.finishDate).format("YYYY-MM-DD") : "";
            },
            width: 110,
            sortable: true,
          },
          {
            prop: "finishBy",
            label: "结束操作人",
            width: 85,
          },
        ],
        slot: [
        {
            prop: "content",
            label: "送销内容(概要展示)",
            width: 300,
          },
          {
            prop: "remark",
            label: "备注",
            width: 200,
          },
          {
            prop: "action",
            label: "操作",
            width: 260,
            align: "left",
          },
        ],
      },
      multipleSelection: []
    };
  },
  components: {
    invoicesDialog,
  },
  computed: {
    imageStyle() {
      return {
        width: `300px`,
        height: 'auto' // 保持图片的原始宽高比
      };
    }
  },
  created() {
    this.getStatus()
    this.getLists();
  },
  methods: {
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisiblePrew = true;
    },
    tableblue2(e, label) {
      deliveryremark({id:e.id,remark:e.remark}).then(res => {
        const { code, msg } = res
        if (code == 200) {
          this.$modal.msgSuccess(label);
          this.getLists();
        }
        else {
          this.$modal.error(msg);
        }
      })
    },
    // 新建送销任务
    jumpContainer() {
      if (this.multipleSelection.length == 0) return this.$modal.msgWarning('请选择要预约送销的数据')
      let arr = []
      this.multipleSelection.forEach(item => [
        arr.push(item.id)
      ])
      deliveryadd({ ids: arr.toString() }).then(res => {
        const { code, msg } = res
        if (code == 200) {
          this.$modal.msgSuccess("操作成功");
          this.getList2('inUse');
          this.getLists()
          this.open3 = false
        }
        else {
          this.$modal.error(msg);
        }
      })
    },
    // 打开单据页面
    invoices(row) {
      this.$refs.invoicesDialog.openDialog(row);
    },
    // 获取状态
    getStatus() {
      queryDeliveryStatus().then((res) => {
        this.statusOption = res.data;
      });
    },
    // 获取列表
    getLists() {
      this.loading = true;
      this.queryParams.displayCancel = this.displayCancel ? 'Y' : 'N'
      getList(this.queryParams).then(res => {
        this.tableData = res.rows
        this.loading = false;
        this.total = res.total
      })
    },
    openopen(e, lable) {
      this.open3 = true;
      this.getList2(e);
    },
    getList2(row) {
      carrierlist({ status: row }).then((response) => {
        this.tableData2 = response.rows;
      });
    },
    handleSelectionChange(e) {
      this.multipleSelection = e;
    },
    // 完成
    accomplish(row) {
      this.tableRowId = row.id
      this.imageUrl = ""
      checkDocument({ id: row.id }).then(res => {
        if (res.data = 0) {
          this.$confirm('未导出单据，是否继续完成此任务？', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.open5 = true;
          })
        } else {
          this.open5 = true
        }

      })
    },
    // 确认完成任务
    sumitAccomplish(flage) {
      if (!this.receiptId && flage) {
        this.$message({
          message: '请上传回执单',
          type: 'warning'
        });
        return
      }
      let params = flage ? {
        id: this.tableRowId,
        fileId: this.receiptId
      } : {
        id: this.tableRowId,
      }
      completeTask(params).then(res => {
        console.log(res, "完成任务")
        if (res.code === 200) {
          this.$message({
            message: '任务已完成',
            type: 'success'
          });
          this.getLists()
          this.open5 = false
          this.tableRowId = ""
          this.receiptId = ""
        }
      })
    },
    // 检验上传照片格式
    beforeAvatarUpload(file) {
      console.log(file.type)
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/png';

      if (!isJPG) {
        this.$message.error('上传头像图片只能是JPG格式或者PNG格式!');
      }

      return isJPG
    },
    // 上传回执单成功回调
    handleUploadSuccess(e) {
      console.log(e);
      if (e.code === 200) {
        this.receiptId = e.fileName
        this.imageUrl = e.url
        this.$message({
          message: '回执上传成功',
          type: 'success'
        });
      }
    },
    // 撤销弹窗
    revocation(row) {
      this.repealFrom = {}
      this.tableRowId = row.id
      checkDocument({ id: row.id }).then(res => {
        this.dialogTitle = res.data > 0 ? '已导出单据，请妥善处理单据并在撤销原因中一并说明' : "是否确认撤销此任务?请在撤销原因中一并说明"
        this.open4 = true;
      })
    },
    // 确认撤销任务
    sumitRevocation() {
      this.$refs['revocationForm'].validate((valid) => {
        if (valid) {
          revokeTask({ id: this.tableRowId, reasonRevocation: this.repealFrom.reason }).then(res => {
            if (res.code === 200) {
              this.$message({
                message: "任务撤销成功",
                type: "success",
              });
              this.tableRowId = ""
              this.open4 = false
              this.getLists()
            }
          })
        } else {
          return false;
        }
      });
    },
    // 提交查询
    onSubmit() {
      if (this.dateRange&&this.dateRange.length) {
        this.queryParams.startDate = this.dateRange[0]
        this.queryParams.endDate = this.dateRange[1]
      }else if(this.dateRange === null){
        this.queryParams.startDate= null,
        this.queryParams.endDate= null
      }
      this.getLists()
    },
    // 重置查询
    resetSubmit(resForm) {
      this.dateRange = []
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        startDate: null,
        endDate: null
      }
      this.getLists()
      this.resetForm(resForm);
    },

    // 选择补齐的容器编码
    handleSelect(item) {
      console.log(item);
    },
  },
};
</script>
<style scoped lang="scss">
::v-deep .el-upload-list__item-name {
  display: none !important;
}

::v-deep .el-upload-list__item.is-success .el-upload-list__item-status-label {
  display: none !important;
}

::v-deep .el-upload-list__item {
  display: none !important;
}

::v-deep .storageCarrier .el-textarea__inner,
::v-deep .storageCarrier .el-input__inner {
  border: none !important;
}

.warnp {
  margin: 0;
  margin-bottom: 20px;
  display: flex;
  align-items: center;

  span {
    font-size: 16px;
    margin-left: 10px;
  }
}

.inline-input {
  width: 180px;
}

.warnSpan {
  color: #e6a23c;
  font-size: 36px;
}

::v-deep .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  text-align: center;
}

.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
