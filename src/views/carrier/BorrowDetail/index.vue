<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="唯一编号" prop="code">
        <el-input
          v-model="queryParams.code"
          placeholder="请输入唯一编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="借阅申请编号" prop="borrowId">
        <el-input
          v-model="queryParams.borrowId"
          placeholder="请输入借阅申请编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体编号" prop="carrierSn">
        <el-input
          v-model="queryParams.carrierSn"
          placeholder="请输入载体编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体id" prop="carrierId">
        <el-input
          v-model="queryParams.carrierId"
          placeholder="请输入载体id"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="实际借出时间" prop="actualBorrowDate">
        <el-date-picker clearable
          v-model="queryParams.actualBorrowDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择实际借出时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="实际归还时间" prop="actualReturnDate">
        <el-date-picker clearable
          v-model="queryParams.actualReturnDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择实际归还时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="确认人" prop="confirmStaff">
        <el-input
          v-model="queryParams.confirmStaff"
          placeholder="请输入确认人"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载体状态" prop="state">
        <el-input
          v-model="queryParams.state"
          placeholder="请输入载体状态"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否运行外出" prop="allowInout">
        <el-input
          v-model="queryParams.allowInout"
          placeholder="请输入是否运行外出"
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
          v-hasPermi="['carrier:BorrowDetail:add']"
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
          v-hasPermi="['carrier:BorrowDetail:edit']"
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
          v-hasPermi="['carrier:BorrowDetail:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:BorrowDetail:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="BorrowDetailList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="${comment}" align="center" prop="id" />
      <el-table-column label="唯一编号" align="center" prop="code" />
      <el-table-column label="借阅申请编号" align="center" prop="borrowId" />
      <el-table-column label="载体编号" align="center" prop="carrierSn" />
      <el-table-column label="载体id" align="center" prop="carrierId" />
      <el-table-column label="实际借出时间" align="center" prop="actualBorrowDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.actualBorrowDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="实际归还时间" align="center" prop="actualReturnDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.actualReturnDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="确认人" align="center" prop="confirmStaff" />
      <el-table-column label="载体状态" align="center" prop="state" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="是否运行外出" align="center" prop="allowInout" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:BorrowDetail:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:BorrowDetail:remove']"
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

    <!-- 添加或修改载体借阅详情对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="唯一编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入唯一编号" />
        </el-form-item>
        <el-form-item label="借阅申请编号" prop="borrowId">
          <el-input v-model="form.borrowId" placeholder="请输入借阅申请编号" />
        </el-form-item>
        <el-form-item label="载体编号" prop="carrierSn">
          <el-input v-model="form.carrierSn" placeholder="请输入载体编号" />
        </el-form-item>
        <el-form-item label="载体id" prop="carrierId">
          <el-input v-model="form.carrierId" placeholder="请输入载体id" />
        </el-form-item>
        <el-form-item label="实际借出时间" prop="actualBorrowDate">
          <el-date-picker clearable
            v-model="form.actualBorrowDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择实际借出时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="实际归还时间" prop="actualReturnDate">
          <el-date-picker clearable
            v-model="form.actualReturnDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择实际归还时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="确认人" prop="confirmStaff">
          <el-input v-model="form.confirmStaff" placeholder="请输入确认人" />
        </el-form-item>
        <el-form-item label="载体状态" prop="state">
          <el-input v-model="form.state" placeholder="请输入载体状态" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
        <el-form-item label="是否运行外出" prop="allowInout">
          <el-input v-model="form.allowInout" placeholder="请输入是否运行外出" />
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
import { listBorrowDetail, getBorrowDetail, delBorrowDetail, addBorrowDetail, updateBorrowDetail } from "@/api/carrier/BorrowDetail";

export default {
  name: "BorrowDetail",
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
      // 载体借阅详情表格数据
      BorrowDetailList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        code: null,
        borrowId: null,
        carrierSn: null,
        carrierId: null,
        actualBorrowDate: null,
        actualReturnDate: null,
        confirmStaff: null,
        state: null,
        allowInout: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        code: [
          { required: true, message: "唯一编号不能为空", trigger: "blur" }
        ],
        borrowId: [
          { required: true, message: "借阅申请编号不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询载体借阅详情列表 */
    getList() {
      this.loading = true;
      listBorrowDetail(this.queryParams).then(response => {
        this.BorrowDetailList = response.rows;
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
        borrowId: null,
        carrierSn: null,
        carrierId: null,
        actualBorrowDate: null,
        actualReturnDate: null,
        confirmStaff: null,
        state: null,
        remark: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        tenantId: null,
        allowInout: null,
        doorId: null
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
      this.title = "添加载体借阅详情";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getBorrowDetail(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改载体借阅详情";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateBorrowDetail(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addBorrowDetail(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除载体借阅详情编号为"' + ids + '"的数据项？').then(function() {
        return delBorrowDetail(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/BorrowDetail/export', {
        ...this.queryParams
      }, `BorrowDetail_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
