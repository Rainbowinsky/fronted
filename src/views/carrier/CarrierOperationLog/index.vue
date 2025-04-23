<template>
  <div class="app-container">
    <el-form :model="queryParams" class="class_form" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="载体名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入载体名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="载体编号" prop="number">
        <el-input
          v-model="queryParams.number"
          placeholder="请输入载体编号"
          clearable
        />
      </el-form-item>
      <el-form-item label="载体类型" prop="type">
        <el-select
        placeholder="请选择载体类型"
        v-model="queryParams.type"
        clearable>
          <el-option
          v-for="item in carrierOptions"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="载体密级" prop="securityLevel">
        <el-select
        placeholder="请选择密级"
        v-model="queryParams.securityLevel"
        clearable>
          <el-option
          v-for="item in secrecyLevel"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
        placeholder="请选择状态"
        v-model="queryParams.status"
        clearable>
        <el-option
          v-for="item in carrierStatus"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="责任人" prop="responsiblePersonId">
        <el-select
          filterable
          placeholder="请选择负责人"
          v-model="queryParams.responsiblePersonId"
          clearable>
            <el-option
            v-for="item in seletUser"
            :key="item.userId"
            :label="`${item.nickName} (${item.userName})`"
            :value="item.userId">
            </el-option>
          </el-select>
      </el-form-item>
      <el-form-item label="所属柜组" prop="cabinetGroupId">
        <el-select
        placeholder="请选择柜组"
        @change="handleCabinetGroupChange"
        v-model="queryParams.cabinetGroupId"
        clearable>
          <el-option
          v-for="item in cabinetList"
          :key="item.id"
          :label="item.cabinetName"
          :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="所属柜格" prop="cabinetCellId">
        <el-select
        placeholder="请选择柜组"
        v-model="queryParams.cabinetCellId"
        clearable>
          <el-option
          v-for="item in cabinetItemList"
          :key="item.id"
          :label="item.number"
          :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['carrier:CarrierOperationLog:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['carrier:CarrierOperationLog:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['carrier:CarrierOperationLog:remove']"
        >删除</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CarrierOperationLog:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CarrierOperationLogList">
      <el-table-column label="单位名称" align="center" width="100" prop="companyName" />
      <el-table-column label="部门名称" align="center" width="100" prop="departmentName" />
      <el-table-column label="责任人" align="center" width="100" prop="responsiblePerson" />
      <el-table-column label="载体名称" align="center" width="100" prop="name" />
      <el-table-column label="载体类型" align="center" width="100" prop="typeName" />
      <el-table-column label="载体序列号" align="center" width="100" prop="deviceSerialNumber" />
      <el-table-column label="载体密级" align="center" width="100" prop="securityLevelName" />
      <el-table-column label="户籍化编码" align="center" width="100" prop="encryptedRegistrationCode" />
      <el-table-column label="状态" align="center" width="100" prop="statusName" />
      <el-table-column label="所属柜组" align="center" width="100" prop="cabinetGroupName" />
      <el-table-column label="所属柜体" align="center" width="100" prop="cabinetItemCode" />
      <el-table-column label="载体编号" align="center" width="100" prop="number" />
      <el-table-column label="标签次数" align="center" width="100" prop="rfidCount" />
      <el-table-column label="备注" align="center" width="100"  prop="remark" />
      <el-table-column label="授权开始时间" align="center" width="110" prop="authorizationStartTime" />
      <el-table-column label="授权结束时间" align="center" width="110" prop="authorizationEndTime" />
      <el-table-column label="持有人" align="center" prop="holderName" />
      <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'view')"
          >操作记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改载体操作对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" append-to-body>
      <el-divider content-position="left">载体信息</el-divider>
      <el-descriptions class="margin-top" :column="4" border>
        <el-descriptions-item label="载体类型">{{ form.typeName }}</el-descriptions-item>
        <el-descriptions-item label="载体编码">{{ form.number }}</el-descriptions-item>
        <el-descriptions-item label="载体名称">{{ form.name }}</el-descriptions-item>
        <el-descriptions-item label="密级">{{ form.securityLevelName }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ form.departmentName }}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{ form.responsiblePerson }}</el-descriptions-item>
        <el-descriptions-item label="RFID">{{ form.rfid }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-divider content-position="left">操作信息</el-divider>
      <el-table v-loading="loading" :data="dialogColumn.list">
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="载体名称" align="center" width="100" prop="mediumName" />
        <el-table-column label="载体密级" align="center" width="100" prop="securityLevelName" />
        <el-table-column label="载体状态" align="center" width="100" prop="mediumStatusName" />
        <el-table-column label="载体类型" align="center" width="100" prop="mediumTypeName" />
        <el-table-column label="持有人" align="center" width="100" prop="holderName" />
        <el-table-column label="单位" align="center" width="100" prop="companyName" />
        <el-table-column label="部门" align="center" width="100" prop="departmentName" />
        <el-table-column label="户籍化编码" align="center" width="100" prop="encryptedRegistrationCode" />
        <el-table-column label="载体序列号" align="center" width="100" prop="mediumNumber" />
        <el-table-column label="记录时间" align="center" width="100" prop="createTime" />
        <el-table-column label="记录类型" align="center" width="100" prop="recodeType" />
        <el-table-column label="记录位置" align="center" width="100" prop="">
          <template slot-scope="scope">
            <div>{{ scope.row.cabinetName }}-{{ scope.row.cabinetItemCode }}</div>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="dialogColumn.total>0"
        :total="dialogColumn.total"
        :page.sync="dialogColumn.pageNum"
        :limit.sync="dialogColumn.pageSize"
        @pagination="getdialoglistCarrier"
      />
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listData } from "@/api/system/dict/data";
import { listCabinet } from "@/api/carrier/cabinet";
import { listCabinetItem } from "@/api/carrier/CabinetItem";
import { listCarrierOperationLog, getCarrierOperationLog, delCarrierOperationLog, addCarrierOperationLog, updateCarrierOperationLog } from "@/api/carrier/CarrierOperationLog";
import { listCarrierInfo, getCarrierInfo } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";

export default {
  name: "CarrierOperationLog",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      selectRow:{},
      // 总条数
      total: 0,
      // 载体操作表格数据
      CarrierOperationLogList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        cabinetGroupId: null,
        cabinetCellId:null,
        securityLevel: null,
        name: null,
        number:null,
        type: null,
        cabinetItemCode: null,
        cabinetName: null,
        responsiblePersonId: null,
        status: null,
      },
      dialogColumn: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        list:[],
      },
      carrierOptions: [],
      secrecyLevel: [],
      carrierStatus: [],
      cabinetList: [],
      cabinetItemList:[],
      seletUser:[],
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
    this.getDictData()
    this.getlistUser()
    this.listCabinet()
  },
  methods: {
    listCabinet() {
      listCabinet().then(response => {
        this.cabinetList = response.rows;
        console.log(this.cabinetList,'cabinetListcabinetList')
      });
    },
    handleCabinetGroupChange(value) {
      this.queryParams.cabinetCellId = ''
      let row = this.cabinetList.find(item => item.id == value)
      if (row.cabinetItemList) {
        this.cabinetItemList = row.cabinetItemList;
      }
    },
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows
    },

    // 获取类型 密级
    async getDictData(type) {
      let res = await listData({ dictType: 'secrecy_level' })
      this.secrecyLevel = res.rows || []
      let req = await listData({ dictType: 'carrier_type' })
      this.carrierOptions = req.rows || []
      let response = await listData({ dictType: 'carrier_status' })
      this.carrierStatus = response.rows || []
    },
    /** 查询载体操作列表 */
    getList() {
      this.loading = true;
      listCarrierInfo(this.queryParams).then(response => {
        this.CarrierOperationLogList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {};
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加载体操作";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      this.selectRow = row
      this.title = "操作记录";
      getCarrierInfo(id).then(response => {
        this.form = response.data;
        this.open = true;
        //this.title = "修改载体操作";
        this.getdialoglistCarrier(id);
      });
    },
    async getdialoglistCarrier(id) {
      let { pageNum, pageSize } = this.dialogColumn
      console.log(id)
      let obj = { mediumId:this.selectRow.id, pageNum: pageNum, pageSize: pageSize }
      console.log(obj)
      await listCarrierOperationLog(obj).then(res => {
        console.log(res)
        if (res.code == 200) {
          this.dialogColumn.list = res.rows
          this.dialogColumn.total = res.total
        }
      })
   

    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCarrierOperationLog(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCarrierOperationLog(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除载体操作编号为"' + ids + '"的数据项？').then(function() {
        return delCarrierOperationLog(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CarrierOperationLog/export', {
        ...this.queryParams
      }, `CarrierOperationLog_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
