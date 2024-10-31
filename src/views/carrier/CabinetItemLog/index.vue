<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="柜组名称" prop="cabinetName">
        <el-input
          v-model="queryParams.cabinetName"
          placeholder="请输入柜组名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="柜格编号" prop="cabinetItemNumber">
        <el-input
          v-model="queryParams.cabinetItemNumber"
          placeholder="请输入柜格编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态：正常 异常" clearable>
          <el-option
            v-for="dict in dict.type.carrier_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="开门时间" prop="openTime">
        <el-date-picker clearable
          v-model="queryParams.openTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择开门时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="关门时间" prop="closeTime">
        <el-date-picker clearable
          v-model="queryParams.closeTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择关门时间">
        </el-date-picker>
      </el-form-item>
      
      
      <el-form-item label="是否被处理" prop="izHandler">
        <el-input
          v-model="queryParams.izHandler"
          placeholder="请输入是否被处理"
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
          v-hasPermi="['carrier:CabinetItemLog:add']"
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
          v-hasPermi="['carrier:CabinetItemLog:edit']"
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
          v-hasPermi="['carrier:CabinetItemLog:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CabinetItemLog:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CabinetItemLogList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="柜组名称" align="center" prop="cabinetName" />
      <el-table-column label="柜格编号" align="center" prop="cabinetItemNumber" />
      <el-table-column label="开门方式" align="center" prop="openType" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.carrier_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="开门时间" align="center" prop="openTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.openTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="关门时间" align="center" prop="closeTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.closeTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="开门前存储列表" align="center" prop="beforeOpen" />
      <el-table-column label="开门后存储列表" align="center" prop="afterOpen" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="是否被处理" align="center" prop="izHandler" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:CabinetItemLog:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:CabinetItemLog:remove']"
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

    <!-- 添加或修改柜格操作日志对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="柜组名称" prop="cabinetName">
          <el-input v-model="form.cabinetName" placeholder="请输入柜组名称" />
        </el-form-item>
        <el-form-item label="柜格编号" prop="cabinetItemNumber">
          <el-input v-model="form.cabinetItemNumber" placeholder="请输入柜格编号" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.carrier_status"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="开门时间" prop="openTime">
          <el-date-picker clearable
            v-model="form.openTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择开门时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="关门时间" prop="closeTime">
          <el-date-picker clearable
            v-model="form.closeTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择关门时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="开门前存储列表" prop="beforeOpen">
          <el-input v-model="form.beforeOpen" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="开门后存储列表" prop="afterOpen">
          <el-input v-model="form.afterOpen" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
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
import { listCabinetItemLog, getCabinetItemLog, delCabinetItemLog, addCabinetItemLog, updateCabinetItemLog } from "@/api/carrier/CabinetItemLog";

export default {
  name: "CabinetItemLog",
  dicts: ['carrier_status'],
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
      // 柜格操作日志表格数据
      CabinetItemLogList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        cabinetName: null,
        cabinetItemNumber: null,
        openType: null,
        status: null,
        openTime: null,
        closeTime: null,
        beforeOpen: null,
        afterOpen: null,
        izEnd: null,
        afterClose: null,
        timeoutTime: null,
        alertType: null,
        izHandler: null,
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
    /** 查询柜格操作日志列表 */
    getList() {
      this.loading = true;
      listCabinetItemLog(this.queryParams).then(response => {
        this.CabinetItemLogList = response.rows;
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
        cabinetId: null,
        cabinetName: null,
        cabinetItemId: null,
        cabinetItemNumber: null,
        openType: null,
        status: null,
        openTime: null,
        closeTime: null,
        beforeOpen: null,
        afterOpen: null,
        remark: null,
        createTime: null,
        createBy: null,
        updateTime: null,
        updateBy: null,
        izEnd: null,
        afterClose: null,
        timeoutTime: null,
        alertType: null,
        izHandler: null,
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
      this.title = "添加柜格操作日志";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getCabinetItemLog(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改柜格操作日志";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCabinetItemLog(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCabinetItemLog(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除柜格操作日志编号为"' + ids + '"的数据项？').then(function() {
        return delCabinetItemLog(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CabinetItemLog/export', {
        ...this.queryParams
      }, `CabinetItemLog_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
