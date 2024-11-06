<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      
      <el-form-item label="申请单号" prop="destructionNumber">
        <el-input
          v-model="queryParams.destructionNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请类型" prop="destructionNumber">
        <el-input
          v-model="queryParams.destructionNumber"
          placeholder="请输入申请类型"
          clearable
        />
      </el-form-item>
      <!-- <el-form-item label="标题" prop="destructionTitle">
        <el-input
          v-model="queryParams.destructionTitle"
          placeholder="请输入标题"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用途" prop="purpose">
        <el-input
          v-model="queryParams.purpose"
          placeholder="请输入用途"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input
          v-model="queryParams.applicant"
          placeholder="请输入申请人"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请级别" prop="level">
        <el-input
          v-model="queryParams.level"
          placeholder="请输入申请级别"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="流程状态" prop="processFlag">
        <el-input
          v-model="queryParams.processFlag"
          placeholder="请输入流程状态"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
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
          v-hasPermi="['carrier:destruction:add']"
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
          v-hasPermi="['carrier:destruction:edit']"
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
          v-hasPermi="['carrier:destruction:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:destruction:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="destructionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="唯一编号" align="center" prop="code" />
      <el-table-column label="申请单号" align="center" prop="destructionNumber" />
      <el-table-column label="标题" align="center" prop="destructionTitle" />
      <el-table-column label="用途" align="center" prop="purpose" />
      <el-table-column label="申请人" align="center" prop="applicant" />
      <el-table-column label="申请级别" align="center" prop="level" />
      <el-table-column label="销毁日期" align="center" prop="destructionDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.destructionDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="预计收缴日期" align="center" prop="returnDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.returnDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="实际收缴日期" align="center" prop="actualReturnDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.actualReturnDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="单据状态" align="center" prop="state" />
      <el-table-column label="流程状态" align="center" prop="processFlag" />
      <el-table-column label="申请部门" align="center" prop="applicantDeptName" />
      <el-table-column label="是否运许外出" align="center" prop="allowInout" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:destruction:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:destruction:remove']"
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

    <!-- 添加或修改销毁申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="唯一编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入唯一编号" />
        </el-form-item>
        <el-form-item label="申请单号" prop="destructionNumber">
          <el-input v-model="form.destructionNumber" placeholder="请输入申请单号" />
        </el-form-item>
        <el-form-item label="标题" prop="destructionTitle">
          <el-input v-model="form.destructionTitle" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="用途" prop="purpose">
          <el-input v-model="form.purpose" placeholder="请输入用途" />
        </el-form-item>
        <el-form-item label="申请人" prop="applicant">
          <el-input v-model="form.applicant" placeholder="请输入申请人" />
        </el-form-item>
        <el-form-item label="申请级别" prop="level">
          <el-input v-model="form.level" placeholder="请输入申请级别" />
        </el-form-item>
        <el-form-item label="销毁日期" prop="destructionDate">
          <el-date-picker clearable
            v-model="form.destructionDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择销毁日期">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="预计收缴日期" prop="returnDate">
          <el-date-picker clearable
            v-model="form.returnDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择预计收缴日期">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="实际收缴日期" prop="actualReturnDate">
          <el-date-picker clearable
            v-model="form.actualReturnDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择实际收缴日期">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
        <el-form-item label="单据状态" prop="state">
          <el-input v-model="form.state" placeholder="请输入单据状态" />
        </el-form-item>
        <el-form-item label="流程状态" prop="processFlag">
          <el-input v-model="form.processFlag" placeholder="请输入流程状态" />
        </el-form-item>
        <el-form-item label="申请部门" prop="applicantDeptName">
          <el-input v-model="form.applicantDeptName" placeholder="请输入申请部门" />
        </el-form-item>
        <el-form-item label="是否运许外出" prop="allowInout">
          <el-input v-model="form.allowInout" placeholder="请输入是否运许外出" />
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
import { listDestruction, getDestruction, delDestruction, addDestruction, updateDestruction } from "@/api/carrier/destruction";

export default {
  name: "Destruction",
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
      // 销毁申请表格数据
      destructionList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        code: null,
        destructionNumber: null,
        destructionTitle: null,
        purpose: null,
        applicant: null,
        level: null,
        destructionDate: null,
        returnDate: null,
        actualReturnDate: null,
        state: null,
        processFlag: null,
        applicantDeptName: null,
        allowInout: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        code: [
          { required: true, message: "唯一编号不能为空", trigger: "blur" }
        ],
        destructionNumber: [
          { required: true, message: "申请单号不能为空", trigger: "blur" }
        ],
        destructionTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询销毁申请列表 */
    getList() {
      this.loading = true;
      listDestruction(this.queryParams).then(response => {
        this.destructionList = response.rows;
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
        code: null,
        destructionNumber: null,
        destructionTitle: null,
        purpose: null,
        applicant: null,
        level: null,
        destructionDate: null,
        returnDate: null,
        actualReturnDate: null,
        remark: null,
        state: null,
        processFlag: null,
        createBy: null,
        createTime: null,
        applicantDeptName: null,
        instanceId: null,
        updateBy: null,
        updateTime: null,
        tenantId: null,
        allowInout: null,
        doorId: null,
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
      this.title = "添加销毁申请";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getDestruction(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改销毁申请";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateDestruction(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addDestruction(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除销毁申请编号为"' + ids + '"的数据项？').then(function() {
        return delDestruction(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/destruction/export', {
        ...this.queryParams
      }, `destruction_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
