<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="流程实例编号" prop="instanceCode">
        <el-input
          v-model="queryParams.instanceCode"
          placeholder="请输入流程实例编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="流程实例名称" prop="instanceName">
        <el-input
          v-model="queryParams.instanceName"
          placeholder="请输入流程实例名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="流程模版编号" prop="templateCode">
        <el-input
          v-model="queryParams.templateCode"
          placeholder="请输入流程模版编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="节点编号" prop="nodeCode">
        <el-input
          v-model="queryParams.nodeCode"
          placeholder="请输入节点编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="节点名称" prop="nodeName">
        <el-input
          v-model="queryParams.nodeName"
          placeholder="请输入节点名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户姓名" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入用户姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户部门名称" prop="userDeptName">
        <el-input
          v-model="queryParams.userDeptName"
          placeholder="请输入用户部门名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="审批时间" prop="approvalTime">
        <el-date-picker clearable
          v-model="queryParams.approvalTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择审批时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="审批意见" prop="approvalOpinion">
        <el-input
          v-model="queryParams.approvalOpinion"
          placeholder="请输入审批意见"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否结束" prop="isEnd">
        <el-input
          v-model="queryParams.isEnd"
          placeholder="请输入是否结束 0:否 1:是"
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
          v-hasPermi="['flow:InstanceNodeUserDetail:add']"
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
          v-hasPermi="['flow:InstanceNodeUserDetail:edit']"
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
          v-hasPermi="['flow:InstanceNodeUserDetail:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['flow:InstanceNodeUserDetail:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="InstanceNodeUserDetailList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="${comment}" align="center" prop="id" />
      <el-table-column label="流程实例编号" align="center" prop="instanceCode" />
      <el-table-column label="流程实例名称" align="center" prop="instanceName" />
      <el-table-column label="流程模版编号" align="center" prop="templateCode" />
      <el-table-column label="节点编号" align="center" prop="nodeCode" />
      <el-table-column label="节点名称" align="center" prop="nodeName" />
      <el-table-column label="用户姓名" align="center" prop="userName" />
      <el-table-column label="用户部门名称" align="center" prop="userDeptName" />
      <el-table-column label="状态" align="center" prop="approvalStatus" />
      <el-table-column label="审批时间" align="center" prop="approvalTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.approvalTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批意见" align="center" prop="approvalOpinion" />
      <el-table-column label="是否结束" align="center" prop="isEnd" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['flow:InstanceNodeUserDetail:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['flow:InstanceNodeUserDetail:remove']"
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

    <!-- 添加或修改模版执行详情对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="流程实例编号" prop="instanceCode">
          <el-input v-model="form.instanceCode" placeholder="请输入流程实例编号" />
        </el-form-item>
        <el-form-item label="流程实例名称" prop="instanceName">
          <el-input v-model="form.instanceName" placeholder="请输入流程实例名称" />
        </el-form-item>
        <el-form-item label="流程模版编号" prop="templateCode">
          <el-input v-model="form.templateCode" placeholder="请输入流程模版编号" />
        </el-form-item>
        <el-form-item label="节点编号" prop="nodeCode">
          <el-input v-model="form.nodeCode" placeholder="请输入节点编号" />
        </el-form-item>
        <el-form-item label="节点名称" prop="nodeName">
          <el-input v-model="form.nodeName" placeholder="请输入节点名称" />
        </el-form-item>
        <el-form-item label="用户姓名" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入用户姓名" />
        </el-form-item>
        <el-form-item label="用户部门名称" prop="userDeptName">
          <el-input v-model="form.userDeptName" placeholder="请输入用户部门名称" />
        </el-form-item>
        <el-form-item label="审批时间" prop="approvalTime">
          <el-date-picker clearable
            v-model="form.approvalTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择审批时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="审批意见" prop="approvalOpinion">
          <el-input v-model="form.approvalOpinion" placeholder="请输入审批意见" />
        </el-form-item>
        <el-form-item label="是否结束" prop="isEnd">
          <el-input v-model="form.isEnd" placeholder="请输入是否结束 0:否 1:是" />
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
import { listInstanceNodeUserDetail, getInstanceNodeUserDetail, delInstanceNodeUserDetail, addInstanceNodeUserDetail, updateInstanceNodeUserDetail } from "@/api/flow/InstanceNodeUserDetail";

export default {
  name: "InstanceNodeUserDetail",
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
      // 模版执行详情表格数据
      InstanceNodeUserDetailList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        instanceCode: null,
        instanceName: null,
        templateCode: null,
        nodeCode: null,
        nodeName: null,
        userName: null,
        userDeptName: null,
        approvalStatus: null,
        approvalTime: null,
        approvalOpinion: null,
        isEnd: null,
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
    /** 查询模版执行详情列表 */
    getList() {
      this.loading = true;
      listInstanceNodeUserDetail(this.queryParams).then(response => {
        this.InstanceNodeUserDetailList = response.rows;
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
        instanceCode: null,
        instanceName: null,
        templateCode: null,
        nodeCode: null,
        nodeName: null,
        userId: null,
        userName: null,
        userDeptId: null,
        userDeptName: null,
        approvalStatus: null,
        approvalTime: null,
        approvalOpinion: null,
        isEnd: null,
        tenantId: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null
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
      this.title = "添加模版执行详情";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getInstanceNodeUserDetail(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改模版执行详情";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateInstanceNodeUserDetail(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addInstanceNodeUserDetail(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除模版执行详情编号为"' + ids + '"的数据项？').then(function() {
        return delInstanceNodeUserDetail(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('flow/InstanceNodeUserDetail/export', {
        ...this.queryParams
      }, `InstanceNodeUserDetail_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
