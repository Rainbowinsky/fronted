<template>
  <div ref="container" class="app-container home">
    <el-button type="primary" size="mini" @click="getStartPhobe">开始盘点</el-button>
    <el-button type="primary" size="mini" @click="getEndPhobe">结束盘点</el-button>
    <el-divider></el-divider>
    <TableComp :height="cilentHeight" ref="tableCom" :columnList="columnList" :tableData="tableData" :loading="loading"
               :rowClassName="tableRowClassName" @handleSelectionChange="handleALlBox">
      <!-- 头部按钮 -->
      <template slot="header">
        <el-row type="flex" justify="space-between">
          <div>
            <!-- <el-button type="primary" plain size="small" @click="cucunzaiti">扫码选择容器
            </el-button> -->
            <el-button type="success" plain size="small" @click="openopen('inUse', '批量预约送销')">批量预约送销
            </el-button>
            <el-button type="primary" plain size="small"
                       @click="openopen('scheduledForDisposal', '生成送销任务')">生成送销任务
            </el-button>
            <!-- <el-button size="small" type="primary" @click="printCodeAction">
                打印容器编码
            </el-button> -->

          </div>
          <el-button type="primary" size="small" @click="help = true">帮助</el-button>
        </el-row>

        <!-- 扫码选择容器 -->
        <el-collapse-transition>
          <el-card class="box-card" v-if="printFlage" style="margin-top: 10px">
            <div slot="header">
              <span>扫码选择容器</span>
            </div>
            <el-form style="margin-top: 10px" :model="printBoxform" inline>
              <el-form-item label="容器编码" prop="input" :rules="[
                                {
                                    required: false,
                                    message: '请点击输入框扫二维码',
                                    trigger: 'blur',
                                },
                            ]">
                <el-input style="width: 240px" ref="printBoxInput" @keyup.native="handleKeyPrintBox"
                          v-model="printBoxform.input" placeholder="请点击输入框扫二维码"></el-input>
              </el-form-item>
              <el-form-item label="">
                <el-input style="width: 240px; opacity: 0"></el-input>
              </el-form-item>
            </el-form>
          </el-card>
        </el-collapse-transition>

        <el-switch v-model="displayCancel" active-text="显示已送销和已注销容器历史记录" style="margin: 15px 0"
                   @change="getList()">
        </el-switch>
      </template>


      <!-- 嵌入 容器编码表格头部 -->
      <template slot="identifierCode" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-input @clear="getList" clearable style="width: 150px" v-model="queryParams.identifierCode"
                    @change="getList" placeholder="请输入容器编码"></el-input>
          <p slot="reference">
            容器编码
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 状态表格头部 -->
      <template slot="statusName" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-select @clear="getList" clearable @change="getList" class="inline-input"
                     v-model="queryParams.status" placeholder="请选择状态" style="width: 150px">
            <el-option v-for="item in statusOption" :key="item.code" :label="item.info" :value="item.code">
            </el-option>
          </el-select>
          <p slot="reference">
            状态
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 状态开始时间表格头部 -->
      <template slot="statusStartTime" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-date-picker @clear="getList" clearable @change="getList" v-model="dateRange"
                          style="width: 200px" value-format="yyyy-MM-dd" type="daterange" range-separator="-"
                          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>

          <p slot="reference">
            状态开始时间
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 临时编号嵌入 -->
      <template slot="prop3" scope="{scope}">
        <div class="storageCarrier">
          <el-input v-model="scope.row.tempNo" @change="tableblue(scope.row, '临时编号修改成功')"></el-input>
        </div>
      </template>
      <!-- 备注嵌入 -->
      <template slot="prop4" scope="{scope}">
        <div class="storageCarrier">
          <el-input :autosize="{ minRows: 1, maxRows: 6 }" @change="tableblue2(scope.row, '备注修改成功')"
                    type="textarea" v-model="scope.row.remark"></el-input>
        </div>
      </template>

      <!-- 操作嵌入 -->
      <template v-slot:action="{ scope }">
        <el-row :gutter="20" type="flex" justify="space-between">

          <div style="margin-left: 10px;">
            <el-button size="mini" type="success" :disabled="scope.row.status != 'inUse'"
                       v-if="scope.row.status == 'inUse'" @click="qitingzhu(4, scope.row)">预约送销
            </el-button>
            <el-button size="mini" type="success" v-if="scope.row.status == 'scheduledForDisposal'"
                       @click="qitingzhu(5, scope.row)">撤回预约
            </el-button>
          </div>


          <el-popover placement="bottom" trigger="click" style="margin-bottom:10px;margin-right: 15px;">
            <el-row type="flex" justify="center" v-if="scope.row.status === 'inUse'"
                    style="margin-bottom:10px">
              <el-button type="primary" size="mini" @click="qitingzhu(3, scope.row)">删除容器
              </el-button>
            </el-row>

            <el-row type="flex" justify="center" style="margin-bottom:10px">
              <el-button size="mini" type="danger" @click="yichang(scope.row.id)">异常报备
              </el-button>
            </el-row>


            <el-button size="mini" style="margin-left:10px" slot="reference" type="text">更多</el-button>
          </el-popover>
        </el-row>


      </template>
    </TableComp>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
                :limit.sync="queryParams.pageSize" @pagination="getList"/>
    <!-- 异常报备弹窗 -->
    <el-dialog :close-on-click-modal="false" title="异常报备" :visible.sync="open2" width="500px" append-to-body>
      <el-form ref="form2" :model="form2" label-width="80px">
        <el-form-item label="异常报备" prop="type" :rules="[
                    { required: true, message: '异常报备不能为空', trigger: 'blur' },
                ]">
          <el-radio-group v-model="form2.type">
            <el-radio label="damaged">损坏</el-radio>
            <el-radio label="lost">遗失</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form2.remark" type="textarea" placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm2">确 定</el-button>
        <el-button @click="open2 = false">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 批量-->
    <el-dialog :close-on-click-modal="false" :title="title3" :visible.sync="open3" width="80%" append-to-body>
      <TableComp :columnList="columnList2" :tableData="tableData2" @handleSelectionChange="handleSelectionChange">
      </TableComp>
      <pagination v-show="total2 > 0" :total="total2" :page.sync="queryParams2.pageNum"
                  :limit.sync="queryParams2.pageSize" @pagination="getList2"/>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="piliangyuyue">确 定</el-button>
        <el-button @click="open3 = false">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 帮助 -->
    <el-dialog :close-on-click-modal="false" title="帮助" :visible.sync="help" width="80%" append-to-body>
      <ul style="height: 60vh; overflow-y: auto; padding-right: 20px">
        <li v-for="(item, index) in helpList" :key="index">
          <p>
                        <span v-if="item.btnTitle">
                            点击
                            <el-link :underline="false" style="margin-bottom: 3px" type="primary">{{ item.btnTitle }}
                            </el-link>
                            按钮,
                        </span>
            {{ item.title }}
          </p>
          <el-image class="helpImage" :src="item.imgUrl" :preview-src-list="[item.imgUrl]">
          </el-image>
          <!-- <img class="helpImage"  alt="" /> -->
          <el-divider></el-divider>
        </li>
      </ul>
    </el-dialog>
  </div>
</template>

<script>
import moment from "moment";
import {
  carrierDexceptionRepor,
  carrierbatchUpdate,
  carrierupdate,
  carrierlist,
  carrierUpdateTempNo,
  carrierUpdateRemark,
  deliveryadd,
  carrierDetailsqueryDetailCount,
  startPhone,
  stopPhone
} from "@/api/capture";

import {printQrCode} from "@/api/print";
// import user from "@/views/system/user/index.vue"

export default {
  name:'bagMange',
  data() {
    return {
      helpList: [
        {
          //   btnTitle: "连接读卡器",
          title: "连接发卡器,通过连接读卡器读取收缴袋标签。",
          imgUrl: require("@/assets/images/help/contanier/LJDKQ.jpg"),
        },
        {
          // btnTitle: "批量预约送销",
          title: "点击开始盘点。",
          imgUrl: require("@/assets/images/help/contanier/KSQD.jpg"),
        },
        {
          // btnTitle: "批量预约送销",
          title: "开始读取标签。",
          imgUrl: require("@/assets/images/help/contanier/DQBQ.jpg"),
        },
        {
          // btnTitle: "批量预约送销",
          title: "结束盘点",
          imgUrl: require("@/assets/images/help/contanier/JSPD.jpg"),
        },
        {
          btnTitle: "预约送销",
          title: "预约送销,存储载体列表将会锁定。",
          imgUrl: require("@/assets/images/help/contanier/YYSX.jpg"),
        },
        {
          btnTitle: "撤回预约",
          title: "撤回预约，存储载体列表将会恢复可编辑状态",
          imgUrl: require("@/assets/images/help/contanier/YYCH.jpg"),
        },
        {
          btnTitle: "批量预约送销",
          title: "批量预约送销，批量执行预约送销",
          imgUrl: require("@/assets/images/help/contanier/PLYYSX.jpg"),
        },
        {
          // btnTitle: "批量预约送销",
          title: "选择载体信息批量预约送销，批量执行预约送销",
          imgUrl: require("@/assets/images/help/contanier/XZZTPLYYSX.jpg"),
        },
        {
          btnTitle: "生成送销任务",
          title: "将已经预约送销的载体内容，生成送销任务",
          imgUrl: require("@/assets/images/help/contanier/SCSXRW.jpg"),
        },
        {
          // btnTitle: "生成送销任务",
          title: "勾选待送销袋子，生成送销任务",
          imgUrl: require("@/assets/images/help/contanier/XZZTSCSXRW.jpg"),
        },
        {
          btnTitle: "删除容器",
          title: "删除容器信息",
          imgUrl: require("@/assets/images/help/contanier/SCRQ.jpg"),
        },
        {
          btnTitle: "异常报备",
          title: "进入到异常报备页面，进行异常报备",
          imgUrl: require("@/assets/images/help/contanier/YCBB.jpg"),
        },

      ],
      help: false,
      queryParams2: {
        pageNum: 1,
        pageSize: 10,
        containerType: "bag"
      },
      total2: 0,
      cilentHeight: window.innerHeight - 280,
      startPhoneAInvat: null,
      rowForm: [],
      printBoxform: {},
      printFlage: false,
      // 容器类型下拉框
      containerType: [],
      // 状态下拉框
      statusOption: [],
      // 日期范围
      dateRange: [],
      open: false,
      open3: false,
      // 遮罩层
      loading: true,
      form: {
        containerType: "",
        manufacturer: "",
      },
      open2: false,
      form2: {
        type: "",
        remark: "",
      },
      title3: "",
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        identifierCode: "",
        manufacturer: "",
        status: "",
        containerType: "bag"
      },
      total: 0,
      displayCancel: false,
      tableData: [],
      tableData2: [],
      multipleSelection: [],
      columnList: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            type: "index",
            label: "序号",
            width: "55",
          },
          {
            prop: "containerTypeName",
            label: "容器类型",
            width: 120,
          },
          {
            prop: "manufacturerName",
            label: "生产厂商",
            width: 80,
          },
          {
            prop: "deptName",
            label: "部门名称",
            width: 120,
          },
          {
            prop: "leaderName",
            label: "负责人",
            width: 120,
          },
          {
            prop: "officeName",
            label: "办公室",
            width: 120,
          },
          {
            prop: "phone",
            label: "联系电话",
            width: 120,
            // sortable: true,
          },
          {
            prop: "identifierCode",
            label: "容器编码",
            width: 120,
            // sortable: true,
          },
          {
            prop: "statusName",
            label: "状态",
            width: 100,
            // sortable: true,
          },
          {
            prop: "createTime",
            label: "登记时间",
            width: 120,
            // formatter: function (row, column) {
            //     return moment(row.createTime).format("YYYY-MM-DD HH:mm:ss");
            // },
            // sortable: true,
          }
        ],
        slot: [
          {
            prop: "prop3",
            label: "临时编号",

          },
          {
            prop: "prop4",
            label: "备注",
            width: 200

          },

          {
            prop: "action",
            label: "操作",
            width: 160,
            align: "center",
          },
        ],
      },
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
            width: 100,
          },
          {
            prop: "statusStartTime",
            label: "状态开始时间",
            formatter: function (row, column) {
              return moment(row.statusStartTime).format("YYYY-MM-DD HH:mm:ss");
            },
          },
          {
            prop: "dataStorageMedium",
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
      boxIds: [],

    };
  },
  // components: {
  //   user
  // },
  created() {
    this.getList();
  },
  methods: {
    getStartPhobe() {
      startPhone().then(res => {
        if (res.code === 200) {
          this.$message({
            message: '开始盘点',
            type: 'success'
          });
          this.startPhoneAInvat = setInterval(() => {
            this.getList();
          }, 2000)
        }
      })


    },
    getEndPhobe() {
      stopPhone().then(res => {
        if (res.code === 200) {
          clearInterval(this.startPhoneAInvat)
          this.$message({
            message: '盘点结束',
            type: 'success'
          });
          this.getList();
        }
      })
    },
    recallTask() {
      this.$confirm("请在送销任务管理页面撤回 ", "提示", {
        type: "warning",
        showCancelButton: false,
        showConfirmButton: false
      })
    },
    // 扫码选择容器
    handleKeyPrintBox(e) {
      if (e.key.trim() == "Enter") {
        this.queryParams.identifierCode = this.printBoxform.input;
        this.loading = true;
        let parar = {
          scan: "Y",
          // identifierCode:this.printBoxform.input,
          ...this.queryParams,
          displayCancel: this.displayCancel ? "Y" : "N",
          startDate:
              this.dateRange == null || this.dateRange.length == 0
                  ? ""
                  : this.dateRange[0],
          endDate:
              this.dateRange == null || this.dateRange.length == 0
                  ? ""
                  : this.dateRange[1],

        };
        carrierlist(parar).then((response) => {
          this.tableData = response.rows;
          this.total = response.total;
          this.loading = false;
        });
        this.printBoxform.input = "";
        this.queryParams.identifierCode = null;
      }
    },


    openopen(e, lable) {
      this.tableData2 = [];
      this.open3 = true;
      this.title3 = lable;
      this.ea = e
      this.getList2(e);
    },
    getList2() {
      carrierlist({status: this.ea, ...this.queryParams2}).then((response) => {
        this.total2 = response.total
        this.tableData2 = response.rows;
      });
    },
    tableRowClassName({row, rowIndex}) {
      if (rowIndex === 0 && row.scan === "Y") {
        return "successRow";
      }
      return "";
    },
    cucunzaiti() {
      this.printFlage = !this.printFlage;
      this.$nextTick(() => {
        this.printFlage && this.$refs.printBoxInput.focus();
      });
    },
    yichang(id) {
      this.form2 = {
        id,
        type: "damaged",
        remark: "",
        filingType: "Carrier",
      };
      this.open2 = true;
    },

    piliangyuyue() {
      if (this.multipleSelection.length == 0)
        return this.$modal.msgWarning("请选择要预约送销的数据");
      let arr = [];
      this.multipleSelection.forEach((item) => [arr.push(item.id)]);
      if (this.title3 == "批量预约送销") {
        carrierbatchUpdate(arr).then((res) => {
          const {code, msg} = res;
          if (code == 200) {
            this.$modal.msgSuccess("操作成功");
            this.getList2("inUse");
            this.getList();
            this.open3 = false;
          } else {
            this.$modal.error(msg);
          }
        });
      } else if (this.title3 == "生成送销任务") {
        deliveryadd({ids: arr.toString()}).then((res) => {
          const {code, msg} = res;
          if (code == 200) {
            this.$modal.msgSuccess("操作成功");
            this.getList2("scheduledForDisposal");
            this.getList();
            this.open3 = false;
          } else {
            this.$modal.error(msg);
          }
        });
      }
    },
    //鼠标移出
    tableblue(e, label) {
      carrierUpdateTempNo(e).then((res) => {
        const {code, msg} = res;
        if (code == 200) {
          this.$modal.msgSuccess(label);
          this.getList();
        } else {
          this.$modal.error(msg);
        }
      });
    },

    tableblue2(e, label) {
      carrierUpdateRemark(e).then((res) => {
        const {code, msg} = res;
        if (code == 200) {
          this.$modal.msgSuccess(label);
          this.getList();
        } else {
          this.$modal.error(msg);
        }
      });
    },
    handleSelectionChange(e) {
      this.multipleSelection = e;
    },
    handleALlBox(e) {
      this.boxIds = [];
      for (let item of e) {
        this.boxIds.push(item.id);
      }
      this.rowForm = e
    },

    submitForm2() {
      this.$refs["form2"].validate((valid) => {
        if (valid) {
          carrierDexceptionRepor(this.form2).then((response) => {
            this.$modal.msgSuccess("操作成功");
            this.open2 = false;
            this.getList();
          });
        }
      });
    },


    getList() {
      this.loading = true;
      let parar = {
        ...this.queryParams,
        displayCancel: this.displayCancel ? "Y" : "N",
        startDate:
            this.dateRange == null || this.dateRange.length == 0
                ? ""
                : this.dateRange[0],
        endDate:
            this.dateRange == null || this.dateRange.length == 0
                ? ""
                : this.dateRange[1]
      };
      carrierlist(parar).then((response) => {
        this.tableData = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 停用 / 启用 / 注销容器
    qitingzhu(e, row) {
      let arr = {
        1: "停用将清空容器存储载体列表，请确保载体已全部取出",
        2: "请确认是否启用？",
        3: "请确认是否注销容器？",
        4: "预约送销后容器存储载体列表将锁定，请确保不再变动",
        5: "请确认是否撤回？"
      };
      let arr2 = {
        1: "outOfService",
        2: "inUse",
        3: "decommissioned",
        4: "scheduledForDisposal",
        5: "inUse"
      };
      if (e == 4) {
        carrierDetailsqueryDetailCount({id: row.id}).then((res) => {
          console.log(res);
          // if (res.data == 0 && row.containerType == "box") {
          //   this.$alert("请先登记载体", "提示", {
          //     showConfirmButton: false,
          //     showCancelButton: true,
          //     cancelButtonText: "关闭",
          //     type: "warning",
          //   });
          // } else {
          this.$confirm(arr[e], "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }).then(() => {
            let para = {
              id: row.id,
              status: arr2[e],
            };
            carrierupdate(para).then((res) => {
              const {code, msg} = res;
              if (code == 200) {
                this.$modal.msgSuccess("操作成功");
                this.getList();
              } else {
                this.$modal.error(msg);
              }
            });
          });
          // }
        });
      } else {
        this.$confirm(arr[e], "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          let para = {
            id: row.id,
            status: arr2[e],
          };
          carrierupdate(para).then((res) => {
            const {code, msg} = res;
            if (code == 200) {
              this.$modal.msgSuccess("操作成功");
              this.getList();
            } else {
              this.$modal.error(msg);
            }
          });
        });
      }
    },
    printCodeAction() {
      if (this.boxIds.length === 0) {
        this.$notify(
            {
              title: '错误',
              message: "请选择容器",
              type: 'error'
            }
        )
        return;
      }
      if (this.boxIds.length > 1) {
        this.$notify(
            {
              title: '错误',
              message: "只能选择一个容器",
              type: 'error'
            }
        )
        return;
      }
      for (let item of this.tableData) {
        if (item.id === this.boxIds[0]) {
          printQrCode([item.identifierCode]).then((res) => {
            if (res.code === 200) {
              this.$notify(
                  {
                    title: '成功',
                    message: "打印成功",
                    type: 'success'
                  }
              )
            } else {
              this.$notify(
                  {
                    title: '错误',
                    message: res.msg,
                    type: 'error'
                  }
              )
            }
          })
        }
      }

    },


  },
};
</script>

<style lang="scss">
.action {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.successRow {
  background: #f0f9eb !important;
}

.inline-input {
  width: 180px;
}

.helpImage {
  width: 100%;
  height: auto;
  border: 1px solid #e4e7ed;
}
</style>
