<template>
  <div class="app-container home">
    <el-form :model="queryParams" inline ref="ruleForm" label-width="80px" class="demo-ruleForm" v-show="showSearch">
      <el-form-item label="载体名称">
        <el-input placeholder="请输入载体名称" style="width: 180px" v-model="queryParams.mediumName"
                  clearable></el-input>
      </el-form-item>
      <el-form-item label="载体类型">
        <el-select v-model="queryParams.mediumType" placeholder="请选择载体类型" clearable style="width: 180px">
          <el-option v-for="item in containerType" :key="item.code" :label="item.info" :value="item.code">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="载体密级">
        <el-select v-model="queryParams.securityLevel" placeholder="请选择密级" clearable style="width:180px">
          <el-option v-for="item in securityLevelOpinee" :key="item.code" :label="item.info" :value="item.code">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="时间" label-width="40">
        <el-date-picker
          style="width:380px"
          v-model="datetimerange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          value-format="yyyy-MM-dd HH:mm:ss"
          end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button size="mini" type="primary" icon="el-icon-search" @click="submitForm('ruleForm')">搜素</el-button>
        <el-button size="mini" icon="el-icon-refresh-left" @click="resetForm('ruleForm')">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row type="flex" justify="space-between" align="middle" style="margin-bottom: 10px">
      <el-button type="primary" size="mini" @click="handleExport" style="margin-bottom: 10px;">导出</el-button>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getLists"></right-toolbar>
    </el-row>
    <TableComp :columnList="columnList" :tableData="tableData" :loading="loading">
      <template slot="action" scope="{scope}">
        <el-row :gutter="20" type="flex" justify="space-between">
          <div class="oveFlowP" style="padding-top: 5px;">
            <template v-if="scope.row.izHandle">
              已处理
            </template>
            <template v-else>
              <el-tooltip placement="top" content="点击处理">
                <el-button @click="showHandlerFrom(scope.row)" size="small">未处理</el-button>
              </el-tooltip>
            </template>
          </div>
<!--          <el-button type="text" v-show="scope.row.izHandle" @click="seeDetail(scope.row)">详情</el-button>-->
        </el-row>
      </template>
    </TableComp>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getLists"/>
    <el-dialog
      title="处理结果"
      :visible.sync="dialogVisible"
      width="50%">
      <el-descriptions title="" :column="3" border :contentStyle="{ width: '200px' }"
                       :labelStyle="{ width: '100px' }">
        <!--        <el-descriptions-item label="文件状态">{{ descriptions.statusName || "暂无状态" }}</el-descriptions-item>-->

        <!--        <el-descriptions-item label="所属柜组" v-show="descriptions.status === 'inStorage'">-->
        <!--          {{ descriptions.cabinetGroupName || "暂无柜组名称" }}-->
        <!--        </el-descriptions-item>-->

        <!--        <el-descriptions-item label="所属柜格" v-show="descriptions.status === 'inStorage'">-->
        <!--          {{ descriptions.cabinetCellStorageNumber || "暂无柜格名称" }}-->
        <!--        </el-descriptions-item>-->

        <el-descriptions-item label="处理结果说明">{{ descriptions.result || "暂无处理结果说明" }}
        </el-descriptions-item>

        <el-descriptions-item label="图片列表" v-if="!!descriptions.imgList">
          <el-image
            style="width: 100px; height: 100px"
            :src="descriptions.imgList[0]"
            :preview-src-list="descriptions.imgList">
          </el-image>
        </el-descriptions-item>

      </el-descriptions>
      <el-row #footer class="dialog-footer">
        <el-button @click="dialogVisible = false">关闭</el-button>
      </el-row>
    </el-dialog>

    <el-dialog
      title="告警处理"
      width="30%"
      :visible.sync="handlerForm.izShowHandler"
    >
      <el-form class="demo-ruleForm" label-width="80px" :model="handlerForm">
        <el-form-item label="处理结果">
          <el-input v-model="handlerForm.result"></el-input>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="submitHandlerForm">提交</el-button>
          <el-button @click="cancelHandlerForm">关闭</el-button>
        </span>

    </el-dialog>
  </div>
</template>
<script>
import {getList} from "@/api/logTrace/carrierRecord";
import {
  enumscarrierType,
  enumsorsecurity
} from "@/api/capture";
import {handleAlarmLog} from "@/api/carrier/InductionDoor";

export default {
  data() {
    return {
      showSearch: false,
      dialogVisible: false,
      handlerForm: {
        id: "",
        izShowHandler: false,
        result: ""
      },
      descriptions: {
        imgList: []
      },
      columnList: {
        simple: [
          {
            type: "index",
            label: "序号",
            width: "55",
            sortable: true
          },
          {
            prop: "mediumName",
            label: "载体名称",
            sortable: true,
            width: 120
          },
          {
            prop: "securityLevelName",
            label: "载体密级",
            sortable: true,
            width: 120
          },
          {
            prop: "mediumTypeName",
            label: "载体类型",
            sortable: true,
            width: 120
          },
          {
            prop: "holderName",
            label: "责任人",
            sortable: true,
            width: 120
          },
          {
            prop: "companyName",
            label: "单位",
            sortable: true,
            width: 120
          },
          {
            prop: "departmentName",
            label: "部门",
            sortable: true,
            width: 120
          }, {
            prop: "rfidShow",
            label: "户籍化编码",
            width: 170,
            sortable: true
          }, {
            prop: "alertType",
            label: "告警类型",
            sortable: true,
            width: 120
          }, {
            prop: "recodeTime",
            label: "告警时间",
            sortable: true,
            width: 140
          },
          {
            prop: "resultTime",
            label: "处理时间",
            sortable: true,
            width: 140
          },
          // {
          //   prop: "recodeType",
          //   label: "记录类型",
          //   sortable:true,
          //   width:120
          // },
          {
            prop: "recodeLocation",
            label: "告警位置",
            sortable: true,
            width: 120
          },
          {
            prop: "result",
            label: "处理结果",
            sortable: true,
            width: 120
          }
        ],
        slot: [
          {
            prop: "action",
            label: "是否处理",
            align: "center",
            width: 140
          }
        ]
      },
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        izAlert: 1
      },
      total: 0,
      loading: false,
      tableData: [],
      containerType: [],
      securityLevelOpinee: [],
      datetimerange: []
    }
  },
  created() {
    this.getLists()
    enumscarrierType().then((res) => {
      this.containerType = res.data;
    });
    enumsorsecurity().then((res) => {
      this.securityLevelOpinee = res.data;
    });
  },
  methods: {
    /** 导出按钮操作 */
    handleExport() {
      // this.download('/medium/operation-log/export', {
      //   size: 10,
      //   page: 1,
      //   izAlert: true
      // }, `涉密载体管控报警.xlsx`)
      if (this.datetimerange && this.datetimerange.length) {
        this.queryParams.recodeTimeStart = this.datetimerange[0]
        this.queryParams.recodeTimeEnd = this.datetimerange[1]
      } else {
        this.queryParams.recodeTimeStart = null
        this.queryParams.recodeTimeEnd = null
      }
      this.download('/medium/operation-log/export-alert', this.queryParams, `载体管控报警.xlsx`)
    },
    seeDetail(row) {
      if (row.result) {
        this.descriptions = JSON.parse(row.result)
        switch (this.descriptions.status) {
          case 'canceled' :
            this.descriptions.statusName = '注销'
            break
          case 'inTransit' :
            this.descriptions.statusName = '流通中'
            break
          case 'inStorage' :
            this.descriptions.statusName = '存储中'
            break
        }
        this.dialogVisible = true;
        if (!!row.picList) {
          console.log(row.picList);
          this.descriptions.imgList = [];
          for (let item of row.picList.split(",")) {
            this.descriptions.imgList.push(process.env.VUE_APP_BASE_API + "/common/download/resource?resource=/profile" + item)
          }
        }
      }

    },
    resetForm() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        mediumNumber: null,
        izAlert: true
      }
      this.getLists()
    },
    submitForm() {
      if (this.datetimerange && this.datetimerange.length) {
        this.queryParams.recodeTimeStart = this.datetimerange[0]
        this.queryParams.recodeTimeEnd = this.datetimerange[1]
      } else {
        this.queryParams.recodeTimeStart = null
        this.queryParams.recodeTimeEnd = null
      }
      this.getLists()
    },
    getLists() {
      this.loading = true
      getList(this.queryParams).then(res => {
        this.loading = false
        this.tableData = res.data.list
        this.total = parseInt(res.data.total)
      })

    },
    showHandlerFrom(row) {
      this.handlerForm.izShowHandler = true;
      this.handlerForm.id = row.id;
    },
    submitHandlerForm() {
      if (!this.handlerForm.result) {
        this.$modal.alert("请填写处理结果");
        return;
      }
      handleAlarmLog(this.handlerForm.id, this.handlerForm.result).then(e => {
        if (e.code === 200) {
          this.$modal.msg("提交成功");
        } else {
          this.$modal.alertError(e.msg);
        }
      }).finally(() => {
        this.handlerForm.izShowHandler = false;
        this.getLists();
      });
    },
    cancelHandlerForm() {
      this.handlerForm.izShowHandler = false;
      this.handlerForm.id = "";
      this.handlerForm.result = "";
    },
  }
}


</script>

<style scoped lang="scss">
.oveFlowP {
  width: 100%;
  text-align: center;
  margin: 0;
}
</style>
