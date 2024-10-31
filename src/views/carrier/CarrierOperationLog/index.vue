<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="单位名称" prop="companyName">
        <el-input
          v-model="queryParams.companyName"
          placeholder="请输入单位名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="部门名称" prop="departmentName">
        <el-input
          v-model="queryParams.departmentName"
          placeholder="请输入部门名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="记录时间" prop="recodeTime">
        <el-date-picker clearable
          v-model="queryParams.recodeTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择记录时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="记录位置" prop="recodeLocation">
        <el-input
          v-model="queryParams.recodeLocation"
          placeholder="请输入记录位置"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体名称" prop="mediumName">
        <el-input
          v-model="queryParams.mediumName"
          placeholder="请输入载体名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体id" prop="mediumId">
        <el-input
          v-model="queryParams.mediumId"
          placeholder="请输入载体id"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="密级" prop="securityLevel">
        <el-input
          v-model="queryParams.securityLevel"
          placeholder="请输入密级"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="密级名称" prop="securityLevelName">
        <el-input
          v-model="queryParams.securityLevelName"
          placeholder="请输入密级名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="类型名称" prop="mediumTypeName">
        <el-input
          v-model="queryParams.mediumTypeName"
          placeholder="请输入载体类型名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="责任人" prop="responsiblePerson">
        <el-input
          v-model="queryParams.responsiblePerson"
          placeholder="请输入责任人"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="在位柜名称" prop="cabinetName">
        <el-input
          v-model="queryParams.cabinetName"
          placeholder="请输入在位柜名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="载体编号" prop="mediumNumber">
        <el-input
          v-model="queryParams.mediumNumber"
          placeholder="请输入载体编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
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
      </el-col>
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

    <el-table v-loading="loading" :data="CarrierOperationLogList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="单位名称" align="center" prop="companyName" />
      <el-table-column label="部门名称" align="center" prop="departmentName" />
      <el-table-column label="rfid展示" align="center" prop="rfidShow" />
      <el-table-column label="记录时间" align="center" prop="recodeTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.recodeTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="记录类型" align="center" prop="recodeType" />
      <el-table-column label="记录位置" align="center" prop="recodeLocation" />
      <el-table-column label="载体名称" align="center" prop="mediumName" />
      <el-table-column label="载体id" align="center" prop="mediumId" />
      <el-table-column label="密级" align="center" prop="securityLevel" />
      <el-table-column label="密级名称" align="center" prop="securityLevelName" />
      <el-table-column label="载体类型code" align="center" prop="mediumType" />
      <el-table-column label="载体类型名称" align="center" prop="mediumTypeName" />
      <el-table-column label="责任人" align="center" prop="responsiblePerson" />
      <el-table-column label="责任人id" align="center" prop="responsiblePersonId" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="在位柜名称" align="center" prop="cabinetName" />
      <el-table-column label="授权开始时间" align="center" prop="authorizationStartTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.authorizationStartTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="授权结束时间" align="center" prop="authorizationEndTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.authorizationEndTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="载体编号" align="center" prop="mediumNumber" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:CarrierOperationLog:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:CarrierOperationLog:remove']"
          >删除</el-button>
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
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="单位名称" prop="companyName">
          <el-input v-model="form.companyName" placeholder="请输入单位名称" />
        </el-form-item>
        <el-form-item label="部门名称" prop="departmentName">
          <el-input v-model="form.departmentName" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="rfid展示" prop="rfidShow">
          <el-input v-model="form.rfidShow" placeholder="请输入rfid展示" />
        </el-form-item>
        <el-form-item label="记录时间" prop="recodeTime">
          <el-date-picker clearable
            v-model="form.recodeTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择记录时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="记录位置" prop="recodeLocation">
          <el-input v-model="form.recodeLocation" placeholder="请输入记录位置" />
        </el-form-item>
        <el-form-item label="载体名称" prop="mediumName">
          <el-input v-model="form.mediumName" placeholder="请输入载体名称" />
        </el-form-item>
        <el-form-item label="载体id" prop="mediumId">
          <el-input v-model="form.mediumId" placeholder="请输入载体id" />
        </el-form-item>
        <el-form-item label="密级" prop="securityLevel">
          <el-input v-model="form.securityLevel" placeholder="请输入密级" />
        </el-form-item>
        <el-form-item label="密级名称" prop="securityLevelName">
          <el-input v-model="form.securityLevelName" placeholder="请输入密级名称" />
        </el-form-item>
        <el-form-item label="载体类型名称" prop="mediumTypeName">
          <el-input v-model="form.mediumTypeName" placeholder="请输入载体类型名称" />
        </el-form-item>
        <el-form-item label="责任人" prop="responsiblePerson">
          <el-input v-model="form.responsiblePerson" placeholder="请输入责任人" />
        </el-form-item>
        <el-form-item label="责任人id" prop="responsiblePersonId">
          <el-input v-model="form.responsiblePersonId" placeholder="请输入责任人id" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
       
        <el-form-item label="在位柜名称" prop="cabinetName">
          <el-input v-model="form.cabinetName" placeholder="请输入在位柜名称" />
        </el-form-item>
        <el-form-item label="授权开始时间" prop="authorizationStartTime">
          <el-date-picker clearable
            v-model="form.authorizationStartTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择授权开始时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="授权结束时间" prop="authorizationEndTime">
          <el-date-picker clearable
            v-model="form.authorizationEndTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择$授权结束时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="载体编号" prop="mediumNumber">
          <el-input v-model="form.mediumNumber" placeholder="请输入载体编号" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listCarrierOperationLog, getCarrierOperationLog, delCarrierOperationLog, addCarrierOperationLog, updateCarrierOperationLog } from "@/api/carrier/CarrierOperationLog";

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
        companyName: null,
        departmentName: null,
        rfidShow: null,
        recodeTime: null,
        recodeType: null,
        recodeLocation: null,
        mediumName: null,
        mediumId: null,
        securityLevel: null,
        securityLevelName: null,
        mediumType: null,
        mediumTypeName: null,
        responsiblePerson: null,
        responsiblePersonId: null,
        mediumStatusCode: null,
        mediumStatusName: null,
        operationPersonId: null,
        operationPersonName: null,
        izAlert: null,
        alertType: null,
        result: null,
        izHandle: null,
        resultTime: null,
        resultPersonId: null,
        resultPersonName: null,
        rfidMark: null,
        cabinetName: null,
        cabinetItemCode: null,
        authorizationStartTime: null,
        authorizationEndTime: null,
        mediumNumber: null,
        picList: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询载体操作列表 */
    getList() {
      this.loading = true;
      listCarrierOperationLog(this.queryParams).then(response => {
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
      this.form = {
        companyName: null,
        companyId: null,
        departmentName: null,
        departmentId: null,
        rfidShow: null,
        recodeTime: null,
        recodeType: null,
        recodeLocation: null,
        mediumName: null,
        mediumId: null,
        securityLevel: null,
        securityLevelName: null,
        mediumType: null,
        mediumTypeName: null,
        responsiblePerson: null,
        responsiblePersonId: null,
        createTime: null,
        createBy: null,
        updateTime: null,
        updateBy: null,
        remark: null,
        mediumStatusCode: null,
        mediumStatusName: null,
        operationPersonId: null,
        operationPersonName: null,
        izAlert: null,
        alertType: null,
        result: null,
        izHandle: null,
        resultTime: null,
        resultPersonId: null,
        resultPersonName: null,
        rfidMark: null,
        cabinetId: null,
        cabinetName: null,
        cabinetItemId: null,
        cabinetItemCode: null,
        authorizationStartTime: null,
        authorizationEndTime: null,
        mediumNumber: null,
        holderName: null,
        holderNameId: null,
        picList: null,
        tenantId: null
      };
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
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
      getCarrierOperationLog(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改载体操作";
      });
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
