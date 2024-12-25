<template>
  <div class="app-container home">
    <TableComp  :columnList="columnList" :tableData="tableData">
      <template slot="header">
        <el-row type="flex" justify="end">
          <el-button type="primary" size="small" @click="help = true"
            >帮助</el-button
          >
        </el-row>
        <el-switch
          v-model="displayCancel"
          active-text="显示已处理任务历史记录"
          style="margin: 15px 0"
          @change="getList()"
        >
        </el-switch>
      </template>
      <!-- 嵌入 报备人表格头部 -->
      <template slot="reporterName" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-input
            clearable
            @clear="getList"
            @change="getList"
            v-model="queryParams.reporterName"
            placeholder="请输入报备人员"
          ></el-input>
          <p slot="reference">
            报备人
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 异常类型表格头部 -->
      <template slot="exceptionTypeName" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-select
            clearable
            @clear="getList"
            @change="getList"
            class="inline-input"
            v-model="queryParams.exceptionType"
            placeholder="请选择异常类型"
          >
            <el-option
              v-for="item in statusOption"
              :key="item.code"
              :label="item.info"
              :value="item.code"
            >
            </el-option>
          </el-select>
          <p slot="reference">
            异常类型
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 报备时间表格头部 -->
      <template slot="startTime" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-date-picker
            clearable
            @clear="getList"
            @change="getList"
            v-model="dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
          <p slot="reference">
            报备时间
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <template slot="prop1" scope="{scope}">
        <el-button
          type="primary"
          size="mini"
          @click="xiangqing(scope.row.exceptionObjectDetails)"
          >显示详情</el-button
        >
      </template>
      <template slot="prop2" scope="{scope}">
        <el-button
          type="primary"
          size="mini"
          @click="invoices(scope.row, false)"
          v-if="scope.row.exceptionStatus == 'processed'"
          >显示详情</el-button
        >
      </template>
      <template slot="action" scope="{scope}">
        <!-- v-if="scope.row.exceptionStatus!='processed'" -->
        <el-button
          type="primary"
          size="mini"
          @click="invoices(scope.row, true)"
          v-if="scope.row.exceptionStatus != 'processed'"
          >处理</el-button
        >
      </template>
    </TableComp>
    <!-- 异常处理 -->
    <el-dialog
      :close-on-click-modal="false"
      title="异常处理"
      :visible.sync="open"
      width="500px"
      append-to-body
    >
      <el-form ref="form" :model="form" v-if="ist">
        <el-form-item
          label="容器是否确认遗失"
          prop="isLost"
          :rules="[
            {
              required: true,
              message: '容器是否确认遗失不能为空',
              trigger: 'blur',
            },
          ]"
          v-if="!containerOrmedia"
        >
          <el-radio-group v-model="form.isLost">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="容器是否确认损坏"
          prop="isDamage"
          :rules="[
            {
              required: true,
              message: '容器是否确认损坏不能为空',
              trigger: 'blur',
            },
          ]"
          v-if="!containerOrmedia"
        >
          <el-radio-group v-model="form.isDamage">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="容器内载体是否有篡改或遗失"
          prop="isCarrierLostOrTamper"
          :rules="[
            {
              required: true,
              message: '容器内载体是否有篡改或遗失不能为空',
              trigger: 'blur',
            },
          ]"
          v-if="!containerOrmedia"
        >
          <el-radio-group v-model="form.isCarrierLostOrTamper">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="载体是否确认遗失"
          prop="isLost"
          :rules="[
            {
              required: true,
              message: '载体是否确认遗失不能为空',
              trigger: 'blur',
            },
          ]"
          v-if="containerOrmedia"
        >
          <el-radio-group v-model="form.isLost">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="载体是否确认被篡改"
          prop="isTamper"
          :rules="[
            {
              required: true,
              message: '载体是否确认被篡改不能为空',
              trigger: 'blur',
            },
          ]"
          v-if="containerOrmedia"
        >
          <el-radio-group v-model="form.isTamper">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="详情及原因描述" prop="detail">
          <el-input
            v-model="form.detail"
            type="textarea"
            placeholder="请输入内容"
          ></el-input>
        </el-form-item>
      </el-form>
      <el-descriptions
        border
        :column="2"
        v-if="!ist"
        :contentStyle="{ width: '100px' }"
        :labelStyle="{ width: '180px' }"
      >
        <el-descriptions-item
          label="容器是否确认遗失"
          v-if="!containerOrmedia"
          >{{ form.isLost ? "是" : "否" }}</el-descriptions-item
        >
        <el-descriptions-item
          label="容器是否确认损坏"
          v-if="!containerOrmedia"
          >{{ form.isDamage ? "是" : "否" }}</el-descriptions-item
        >
        <el-descriptions-item
          label="容器内载体是否有篡改或遗失"
          v-if="!containerOrmedia"
        >
          {{ form.isCarrierLostOrTamper ? "是" : "否" }}</el-descriptions-item
        >
        <el-descriptions-item
          label="载体是否确认遗失"
          v-if="containerOrmedia"
          >{{ form.isLost ? "是" : "否" }}</el-descriptions-item
        >
        <el-descriptions-item
          label="载体是否确认被篡改"
          v-if="containerOrmedia"
          >{{ form.isTamper ? "是" : "否" }}</el-descriptions-item
        >
        <el-descriptions-item label="详情及原因描述">{{
          form.detail
        }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-if="ist"
          >确 定</el-button
        >
        <el-button @click="open = false">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 详情 -->
    <el-dialog
      :close-on-click-modal="false"
      title="详情"
      :visible.sync="deopen"
      width="80%"
      append-to-body
    >
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>容器详情</span>
        </div>
        <el-descriptions border :column="3">
          <el-descriptions-item label="容器类型">{{
            tableform.containerTypeName
          }}</el-descriptions-item>
          <el-descriptions-item label="生产厂商">{{
            tableform.manufacturer
          }}</el-descriptions-item>
          <el-descriptions-item label="容器编码">{{
            tableform.identifierCode
          }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{
            tableform.remark
          }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <el-card class="box-cards" style="margin-top: 20px">
        <div slot="header" class="clearfix">
          <span>载体详情</span>
        </div>
        <TableComp :columnList="columnList2" :tableData="tableData2">
        </TableComp>
      </el-card>
      <div slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" @click="open = false">确 定</el-button> -->
        <el-button @click="deopen = false">关 闭</el-button>
      </div>
    </el-dialog>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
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
            :preview-src-list="[item.imgUrl]"
          >
          </el-image>
          <!-- <img class="helpImage"  alt="" /> -->
          <el-divider></el-divider>
        </li>
      </ul>
    </el-dialog>
  </div>
</template>
<script>
// import { loadAll } from "@/utils/mock.js";
import { carrierlist, enumscarrierStatus } from "@/api/capture";
import {
  abnormalitylist,
  abnormalityupdateProcessDetail,
  enumsexceptionType,
  getSelectVesselList
} from "@/api/deliveryTask";

import moment from "moment";
export default {
  data() {
    return {
      helpList: [
        {
          btnTitle: "显示已处理任务历史记录",
          title: "可在列表显示处理任务历史记录",
          imgUrl: require("@/assets/images/help/abnormal/history.jpg"),
        },
        {
          btnTitle: "异常对象详情",
          title: "可显示异常容器和载体详情",
          imgUrl: require("@/assets/images/help/abnormal/detail.jpg"),
        },
        {
          btnTitle: "处理结果详情",
          title: "可显示处理结果详情",
          imgUrl: require("@/assets/images/help/abnormal/relust.jpg"),
        },
        {
          btnTitle: "处理",
          title: "可确认处理载体和容器是否被遗失和篡改",
          imgUrl: require("@/assets/images/help/abnormal/manage.jpg"),
        },
      ],
      help: false,
      // 状态下拉框
      statusOption: [],
      // 日期范围
      dateRange: [],
      tableform: {},
      open: false,
      deopen: false,
      displayCancel: false,
      form: {
        isLost: "",
        isDamage: "",
        isCarrierLostOrTamper: "",
        isTamper: "",
        detail: "",
      },
      columnList: {
        simple: [
          {
            label: "序号 ",
            type: "index",
            width: "55",
          },
          {
            prop: "number",
            label: "任务编号 ",
            width: "200",
          },
          {
            prop: "exceptionTypeName",
            label: "异常类型",
            width: 120,
          },
          {
            prop: "startTime",
            label: "报备时间",
            width: 165,
          },

          {
            prop: "reporterName",
            label: "报备人",
            width: 80,
          },
          {
            prop: "remark",
            label: "备注",
          },

          {
            prop: "exceptionStatusName",
            label: "状态",
          },
        ],
        slot: [
          {
            prop: "prop1",
            label: "异常对象详情",
          },
          {
            prop: "prop2",
            label: "处理结果详情",
          },
          {
            prop: "prop3",
            label: "备注",
            // width: 300
          },
          {
            prop: "action",
            label: "操作",
          },
        ],
      },

      columnList2: {
        simple: [
          {
            prop: "carrierSn",
            label: "载体编号",
          },
          {
            prop: "carrierName",
            label: "载体名称",
            //sortable: true
          },
          {
            prop: "responsiblePerson",
            label: "责任人",
            //sortable: true
          },
          {
            prop: "typeName",
            label: "载体类型",
          },
          {
            prop: "securityLevelName",
            label: "保密级别",
          },
          {
            prop: "stateName",
            label: "状态",
            //sortable: true
          },
          // {
          //   prop: "securityLevelName",
          //   label: "密级",
          //   //sortable: true
          // },
          // {
          //   prop: "baomiStartTime",
          //   label: "保密开始时间",
          //   formatter: function (row, column) {
          //     return moment(row.confiscationTime).format("YYYY-MM-DD");
          //   },
          //   width: 120,
          // },
          // {
          //   prop: "baomiPeriod",
          //   label: "保密期限",
          // },
          // {
          //   prop: "confiscationTime",
          //   label: "收缴时间",
          //   formatter: function (row, column) {
          //     return moment(row.confiscationTime).format("YYYY-MM-DD");
          //   },
          //   //sortable: true,
          // },
          // {
          //   prop: "remark",
          //   label: "备注",
          // },
          // {
          //   prop: "quantity",
          //   label: "份数",
          // },
        ],
      },
      tableData: [],
      tableData2: [],
      containerOrmedia: false, //容器 //true载体
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        exceptionType: "",
        reporterName: "",
      },
      total: 0,
      elRadio: "",
      ist: false,
    };
  },
  components: {},
  mounted() {
    //状态
    enumsexceptionType().then((res) => {
      this.statusOption = res.data;
    });
    this.getList();
  },
  methods: {
    invoices(row, ist) {
      if (
        row.exceptionType == "containerDamage" ||
        row.exceptionType == "containerLoss"
      ) {
        this.containerOrmedia = false;
      } else {
        this.containerOrmedia = true;
      }
      console.log("row.exceptionType", JSON.parse(row.processingResultDetails));

      this.ist = ist;
      let obj = JSON.parse(row.processingResultDetails);
      if (ist == false) {
        this.form = obj.abnormal || obj.carrier;
      } else {
        this.form = {
          isLost: "",
          isDamage: "",
          isCarrierLostOrTamper: "",
          isTamper: "",
          detail: "",
          abnormalTaskId: row.id,
        };
      }
      console.log(row.exceptionType);
      this.open = true;
    },
    async xiangqing(obj) {
      let obj2 = JSON.parse(obj);
      if (obj != null) {
        let res = await getSelectVesselList(obj2.identifierCode)
        this.tableData2 = res.rows
        this.tableform = obj2;
        // this.tableData2 = obj2.desCarrierDetailsList;
      }
      this.deopen = true;
    },
    submitForm() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          let para = {};
          if (this.containerOrmedia) {
            para = {
              carrier: {
                isLost: this.form.isLost,
                isTamper: this.form.isTamper,
                detail: this.form.detail,
              },
              abnormalTaskId: this.form.abnormalTaskId,
            };
          } else {
            para = {
              abnormalTaskId: this.form.abnormalTaskId,
              abnormal: {
                isLost: this.form.isLost,
                isDamage: this.form.isDamage,
                isCarrierLostOrTamper: this.form.isCarrierLostOrTamper,
                detail: this.form.detail,
              },
            };
          }

          abnormalityupdateProcessDetail(para).then((response) => {
            this.$modal.msgSuccess("操作成功");
            this.open = false;
            this.getList();
          });
        }
      });
    },
    getList() {
      this.loading = true;
      // this.dateRange.length
      let prar = {
        ...this.queryParams,
        exceptionStatus: this.displayCancel ? "processed" : "pending",
        timeRange:
          this.dateRange&&this.dateRange.length != 0
            ? {
                beginTime: this.dateRange[0] + " 00:00:00",
                endTime: this.dateRange[1] + " 23:59:59",
              }
            : "",
        // this.dateRange.length!=0?[this.dateRange[0]+' 00:00:00',this.dateRange[1]+' 23:59:59']:''
      };
      abnormalitylist(prar).then((response) => {
        this.tableData = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    handleSelectionChange(e) {
      this.multipleSelection = e;
    },
    // 打开单据页面

    // 新建送销任务
    jumpContainer() {
      this.$router.push("/container");
    },
    // 完成
    accomplish() {
      this.$confirm("是否完成此任务?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$message({
          type: "success",
          message: "任务已完成!",
        });
      });
    },
    // 撤销
    revocation() {
      this.$confirm("是否撤销此任务?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$message({
          type: "success",
          message: "任务已撤销!",
        });
      });
    },
    // 提交查询
    onSubmit() {},
    // 重置查询
    resetSubmit(resForm) {
      this.resetForm(resForm);
      this.dateRange = [];
      this.getList();
    },
    // 自动补齐容器编码
    querySearch(queryString, cb) {
      // var restaurants = loadAll();
      // var results = queryString
      //   ? restaurants.filter(this.createFilter(queryString))
      //   : restaurants;
      // // 调用 callback 返回建议列表的数据
      // cb(results);
    },
    createFilter(queryString) {
      return (restaurant) => {
        return (
          restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) ===
          0
        );
      };
    },
    // 选择补齐的容器编码
    handleSelect(item) {
      console.log(item);
    },
  },
};
</script>
