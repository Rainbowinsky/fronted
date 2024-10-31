<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      
      <el-form-item label="载体进入容器时间" prop="enterDate">
        <el-date-picker clearable
          v-model="queryParams.enterDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择载体进入容器时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="载体离开容器时间" prop="exitDate">
        <el-date-picker clearable
          v-model="queryParams.exitDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择载体离开容器时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="进入容器目的" prop="purpose">
        <el-input
          v-model="queryParams.purpose"
          placeholder="请输入进入容器目的"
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
          v-hasPermi="['carrier:CarrierContainers:add']"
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
          v-hasPermi="['carrier:CarrierContainers:edit']"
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
          v-hasPermi="['carrier:CarrierContainers:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CarrierContainers:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CarrierContainersList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      
      <el-table-column label="载体进入容器时间" align="center" prop="enterDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.enterDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="载体离开容器时间" align="center" prop="exitDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.exitDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="进入容器目的" align="center" prop="purpose" />

      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:CarrierContainers:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:CarrierContainers:remove']"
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

    <!-- 添加或修改容器载体关联对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="载体id" prop="carrierId">
          <el-input v-model="form.carrierId" placeholder="请输入载体id" />
        </el-form-item>
        <el-form-item label="容器id" prop="containersId">
          <el-input v-model="form.containersId" placeholder="请输入容器id" />
        </el-form-item>
        <el-form-item label="载体进入容器时间" prop="enterDate">
          <el-date-picker clearable
            v-model="form.enterDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择载体进入容器时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="载体离开容器时间" prop="exitDate">
          <el-date-picker clearable
            v-model="form.exitDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择载体离开容器时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="进入容器目的" prop="purpose">
          <el-input v-model="form.purpose" placeholder="请输入进入容器目的" />
        </el-form-item>
        <el-form-item label="${comment}" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入${comment}" />
        </el-form-item>
        <el-form-item label="${comment}" prop="tenantId">
          <el-input v-model="form.tenantId" placeholder="请输入${comment}" />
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
import { listCarrierContainers, getCarrierContainers, delCarrierContainers, addCarrierContainers, updateCarrierContainers } from "@/api/carrier/CarrierContainers";

export default {
  name: "CarrierContainers",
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
      // 容器载体关联表格数据
      CarrierContainersList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        carrierId: null,
        containersId: null,
        enterDate: null,
        exitDate: null,
        purpose: null,
        remark: null,
        tenantId: null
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
    /** 查询容器载体关联列表 */
    getList() {
      this.loading = true;
      listCarrierContainers(this.queryParams).then(response => {
        this.CarrierContainersList = response.rows;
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
        carrierId: null,
        containersId: null,
        enterDate: null,
        exitDate: null,
        purpose: null,
        remark: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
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
      this.title = "添加容器载体关联";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getCarrierContainers(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改容器载体关联";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCarrierContainers(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCarrierContainers(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除容器载体关联编号为"' + ids + '"的数据项？').then(function() {
        return delCarrierContainers(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CarrierContainers/export', {
        ...this.queryParams
      }, `CarrierContainers_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
