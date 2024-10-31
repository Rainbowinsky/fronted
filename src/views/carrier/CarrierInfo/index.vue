<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="载体名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入载体名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体编号" prop="number">
        <el-input
          v-model="queryParams.number"
          placeholder="请输入载体编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="类型" prop="typeName">
        <el-input
          v-model="queryParams.typeName"
          placeholder="请输入载体类型名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="密级" prop="securityLevel">
        <el-input
          v-model="queryParams.securityLevel"
          placeholder="请输入密级code"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="所属柜格" prop="cabinetCellId">
        <el-input
          v-model="queryParams.cabinetCellId"
          placeholder="请输入所属柜格----针对预约后文件列表"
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
      
      
      <el-form-item label="所属柜组" prop="cabinetGroupName">
        <el-input
          v-model="queryParams.cabinetGroupName"
          placeholder="请输入所属柜组"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="是否在柜" prop="izStoring">
        <el-input
          v-model="queryParams.izStoring"
          placeholder="请输入是否在柜格里"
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
          v-hasPermi="['carrier:CarrierInfo:add']"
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
          v-hasPermi="['carrier:CarrierInfo:edit']"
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
          v-hasPermi="['carrier:CarrierInfo:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CarrierInfo:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CarrierInfoList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="载体名称" align="center" prop="name" />
      <el-table-column label="载体编号" align="center" prop="number" />
      <el-table-column label="状态code" align="center" prop="status" />
      <el-table-column label="状态名称" align="center" prop="statusName" />
      <el-table-column label="载体类型code" align="center" prop="type" />
      <el-table-column label="载体类型名称" align="center" prop="typeName" />
      <el-table-column label="文号" align="center" prop="documentNumber" />
      <el-table-column label="设备序列号" align="center" prop="deviceSerialNumber" />
      <el-table-column label="密级code" align="center" prop="securityLevel" />
      <el-table-column label="密级名称" align="center" prop="securityLevelName" />
      <el-table-column label="部门id" align="center" prop="departmentId" />
      <el-table-column label="持有者名称" align="center" prop="holderName" />
      <el-table-column label="所属柜组id" align="center" prop="cabinetGroupId" />
      <el-table-column label="所属柜格" align="center" prop="cabinetCellId" />
      <el-table-column label="户籍化编码原文" align="center" prop="plaintextRegistrationCode" />
      <el-table-column label="户籍化编码密文" align="center" prop="encryptedRegistrationCode" />
      <el-table-column label="生成rfid标签次数" align="center" prop="rfidCount" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="单位名称" align="center" prop="companyName" />
      <el-table-column label="单位id" align="center" prop="companyId" />
      <el-table-column label="责任人" align="center" prop="responsiblePerson" />
      <el-table-column label="责任人id" align="center" prop="responsiblePersonId" />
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
      <el-table-column label="部门名称" align="center" prop="departmentName" />
      <el-table-column label="责任人id" align="center" prop="holderNameId" />
      <el-table-column label="柜组名称" align="center" prop="cabinetGroupName" />
      <el-table-column label="是否在柜格里" align="center" prop="izStoring" />
      
      <el-table-column label="保密期限(天)" align="center" prop="secrecyPeriod" />
      <el-table-column label="载体使用寿命" align="center" prop="usefulLife" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:CarrierInfo:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:CarrierInfo:remove']"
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

    <!-- 添加或修改载体信息对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="载体名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入载体名称" />
        </el-form-item>
        <el-form-item label="载体编号" prop="number">
          <el-input v-model="form.number" placeholder="请输入载体编号" />
        </el-form-item>
        <el-form-item label="状态名称" prop="statusName">
          <el-input v-model="form.statusName" placeholder="请输入状态名称" />
        </el-form-item>
        <el-form-item label="载体类型名称" prop="typeName">
          <el-input v-model="form.typeName" placeholder="请输入载体类型名称" />
        </el-form-item>
        <el-form-item label="设备序列号" prop="deviceSerialNumber">
          <el-input v-model="form.deviceSerialNumber" placeholder="请输入设备序列号" />
        </el-form-item>
        <el-form-item label="密级code" prop="securityLevel">
          <el-input v-model="form.securityLevel" placeholder="请输入密级code" />
        </el-form-item>
        <el-form-item label="密级名称" prop="securityLevelName">
          <el-input v-model="form.securityLevelName" placeholder="请输入密级名称" />
        </el-form-item>
        <el-form-item label="部门id" prop="departmentId">
          <el-input v-model="form.departmentId" placeholder="请输入部门id" />
        </el-form-item>
        <el-form-item label="持有者名称" prop="holderName">
          <el-input v-model="form.holderName" placeholder="请输入持有者名称" />
        </el-form-item>
        <el-form-item label="所属柜组id" prop="cabinetGroupId">
          <el-input v-model="form.cabinetGroupId" placeholder="请输入所属柜组id" />
        </el-form-item>
        <el-form-item label="所属柜格id" prop="cabinetCellId">
          <el-input v-model="form.cabinetCellId" placeholder="请输入所属柜格id----针对预约后文件列表" />
        </el-form-item>
        <el-form-item label="所属柜格id" prop="cabinetCellStorageId">
          <el-input v-model="form.cabinetCellStorageId" placeholder="请输入所属柜格id——针对存储文件列表" />
        </el-form-item>
        <el-form-item label="户籍化编码原文" prop="plaintextRegistrationCode">
          <el-input v-model="form.plaintextRegistrationCode" placeholder="请输入户籍化编码原文" />
        </el-form-item>
        <el-form-item label="户籍化编码密文" prop="encryptedRegistrationCode">
          <el-input v-model="form.encryptedRegistrationCode" placeholder="请输入户籍化编码密文" />
        </el-form-item>
        <el-form-item label="生成rfid标签次数" prop="rfidCount">
          <el-input v-model="form.rfidCount" placeholder="请输入生成rfid标签次数" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="单位名称" prop="companyName">
          <el-input v-model="form.companyName" placeholder="请输入单位名称" />
        </el-form-item>
        <el-form-item label="单位id" prop="companyId">
          <el-input v-model="form.companyId" placeholder="请输入单位id" />
        </el-form-item>
        <el-form-item label="责任人" prop="responsiblePerson">
          <el-input v-model="form.responsiblePerson" placeholder="请输入责任人" />
        </el-form-item>
        <el-form-item label="责任人id" prop="responsiblePersonId">
          <el-input v-model="form.responsiblePersonId" placeholder="请输入责任人id" />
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
            placeholder="请选择授权结束时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="部门名称" prop="departmentName">
          <el-input v-model="form.departmentName" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="责任人id" prop="holderNameId">
          <el-input v-model="form.holderNameId" placeholder="请输入责任人id" />
        </el-form-item>
        <el-form-item label="柜组名称" prop="cabinetGroupName">
          <el-input v-model="form.cabinetGroupName" placeholder="请输入柜组名称" />
        </el-form-item>
        
        <el-form-item label="是否在柜格里" prop="izStoring">
          <el-input v-model="form.izStoring" placeholder="请输入是否在柜格里" />
        </el-form-item>
        
        <el-form-item label="保密期限(天)" prop="secrecyPeriod">
          <el-input v-model="form.secrecyPeriod" placeholder="请输入保密期限(天)" />
        </el-form-item>
        <el-form-item label="载体使用寿命" prop="usefulLife">
          <el-input v-model="form.usefulLife" placeholder="请输入载体使用寿命" />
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
import { listCarrierInfo, getCarrierInfo, delCarrierInfo, addCarrierInfo, updateCarrierInfo } from "@/api/carrier/CarrierInfo";

export default {
  name: "CarrierInfo",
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
      // 载体信息表格数据
      CarrierInfoList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        number: null,
        status: null,
        statusName: null,
        type: null,
        typeName: null,
        documentNumber: null,
        deviceSerialNumber: null,
        securityLevel: null,
        securityLevelName: null,
        departmentId: null,
        holderName: null,
        cabinetGroupId: null,
        cabinetCellId: null,
        cabinetCellStorageId: null,
        plaintextRegistrationCode: null,
        encryptedRegistrationCode: null,
        rfid: null,
        rfidCount: null,
        companyName: null,
        companyId: null,
        responsiblePerson: null,
        responsiblePersonId: null,
        authorizationStartTime: null,
        authorizationEndTime: null,
        departmentName: null,
        holderNameId: null,
        cabinetGroupName: null,
        cabinetCellStorageNumber: null,
        izStoring: null,
        outNum: null,
        inNum: null,
        exceptionNum: null,
        deleteTime: null,
        uniqueCode: null,
        secrecyPeriod: null,
        usefulLife: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        name: [
          { required: true, message: "载体名称不能为空", trigger: "blur" }
        ],
        izStoring: [
          { required: true, message: "是否在柜格里不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询载体信息列表 */
    getList() {
      this.loading = true;
      listCarrierInfo(this.queryParams).then(response => {
        this.CarrierInfoList = response.rows;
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
        name: null,
        number: null,
        status: null,
        statusName: null,
        type: null,
        typeName: null,
        documentNumber: null,
        deviceSerialNumber: null,
        securityLevel: null,
        securityLevelName: null,
        departmentId: null,
        holderName: null,
        cabinetGroupId: null,
        cabinetCellId: null,
        cabinetCellStorageId: null,
        plaintextRegistrationCode: null,
        encryptedRegistrationCode: null,
        rfid: null,
        rfidCount: null,
        remark: null,
        createTime: null,
        createBy: null,
        updateTime: null,
        updateBy: null,
        companyName: null,
        companyId: null,
        responsiblePerson: null,
        responsiblePersonId: null,
        authorizationStartTime: null,
        authorizationEndTime: null,
        departmentName: null,
        holderNameId: null,
        cabinetGroupName: null,
        cabinetCellStorageNumber: null,
        izStoring: null,
        outNum: null,
        inNum: null,
        exceptionNum: null,
        deleteTime: null,
        uniqueCode: null,
        secrecyPeriod: null,
        usefulLife: null,
        tenantId: null,
        delFlag: null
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
      this.title = "添加载体信息";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getCarrierInfo(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改载体信息";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCarrierInfo(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCarrierInfo(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除载体信息编号为"' + ids + '"的数据项？').then(function() {
        return delCarrierInfo(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CarrierInfo/export', {
        ...this.queryParams
      }, `CarrierInfo_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
