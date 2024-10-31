<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      
      <el-form-item label="柜格编号" prop="number">
        <el-input
          v-model="queryParams.number"
          placeholder="请输入柜格编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="控制电路板通信地址" prop="address">
        <el-input
          v-model="queryParams.address"
          placeholder="请输入控制电路板通信地址"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="控制电路板端口号" prop="port">
        <el-input
          v-model="queryParams.port"
          placeholder="请输入控制电路板端口号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="预约开始时间" prop="startDate">
        <el-date-picker clearable
          v-model="queryParams.startDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择预约开始时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="预约结束时间" prop="endDate">
        <el-date-picker clearable
          v-model="queryParams.endDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择预约结束时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="com口" prop="com">
        <el-input
          v-model="queryParams.com"
          placeholder="请输入com口"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="天线通信列表" prop="communication">
        <el-input
          v-model="queryParams.communication"
          placeholder="请输入天线通信列表"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="取件人id" prop="pickUpId">
        <el-input
          v-model="queryParams.pickUpId"
          placeholder="请输入取件人id"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="取件人名称" prop="pickUpName">
        <el-input
          v-model="queryParams.pickUpName"
          placeholder="请输入取件人名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="sn" prop="sn">
        <el-input
          v-model="queryParams.sn"
          placeholder="请输入sn"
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
          v-hasPermi="['carrier:CabinetItem:add']"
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
          v-hasPermi="['carrier:CabinetItem:edit']"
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
          v-hasPermi="['carrier:CabinetItem:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CabinetItem:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CabinetItemList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="柜格编号" align="center" prop="number" />
      <el-table-column label="控制电路板通信地址" align="center" prop="address" />
      <el-table-column label="控制电路板端口号" align="center" prop="port" />
      <el-table-column label="预约开始时间" align="center" prop="startDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.startDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="预约结束时间" align="center" prop="endDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.endDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="com口" align="center" prop="com" />
      <el-table-column label="天线通信列表" align="center" prop="communication" />
      <el-table-column label="取件人id" align="center" prop="pickUpId" />
      <el-table-column label="取件人名称" align="center" prop="pickUpName" />
      <el-table-column label="sn编码" align="center" prop="sn" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:CabinetItem:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:CabinetItem:remove']"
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

    <!-- 添加或修改柜格对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        
        <el-form-item label="柜格编号" prop="number">
          <el-input v-model="form.number" placeholder="请输入柜格编号" />
        </el-form-item>
        <el-form-item label="控制电路板通信地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入控制电路板通信地址" />
        </el-form-item>
        <el-form-item label="控制电路板端口号" prop="port">
          <el-input v-model="form.port" placeholder="请输入控制电路板端口号" />
        </el-form-item>
        <el-form-item label="预约开始时间" prop="startDate">
          <el-date-picker clearable
            v-model="form.startDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择预约开始时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="预约结束时间" prop="endDate">
          <el-date-picker clearable
            v-model="form.endDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择预约结束时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="com口" prop="com">
          <el-input v-model="form.com" placeholder="请输入com口" />
        </el-form-item>
        <el-form-item label="天线通信列表" prop="communication">
          <el-input v-model="form.communication" placeholder="请输入天线通信列表" />
        </el-form-item>
        <el-form-item label="取件人id" prop="pickUpId">
          <el-input v-model="form.pickUpId" placeholder="请输入取件人id" />
        </el-form-item>
        <el-form-item label="取件人名称" prop="pickUpName">
          <el-input v-model="form.pickUpName" placeholder="请输入取件人名称" />
        </el-form-item>
        
        <el-form-item label="sn编号" prop="sn">
          <el-input v-model="form.sn" placeholder="请输入sn" />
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
import { listCabinetItem, getCabinetItem, delCabinetItem, addCabinetItem, updateCabinetItem } from "@/api/carrier/CabinetItem";

export default {
  name: "CabinetItem",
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
      // 柜格表格数据
      CabinetItemList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        cabinetId: null,
        status: null,
        statusName: null,
        number: null,
        address: null,
        port: null,
        startDate: null,
        endDate: null,
        com: null,
        communication: null,
        pickUpId: null,
        pickUpName: null,
        izOpen: null,
        sn: null,
        boxType: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        cabinetId: [
          { required: true, message: "$comment不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询柜格列表 */
    getList() {
      this.loading = true;
      listCabinetItem(this.queryParams).then(response => {
        this.CabinetItemList = response.rows;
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
        status: null,
        statusName: null,
        number: null,
        address: null,
        port: null,
        startDate: null,
        endDate: null,
        remark: null,
        createTime: null,
        createBy: null,
        updateTime: null,
        updateBy: null,
        com: null,
        communication: null,
        pickUpId: null,
        pickUpName: null,
        izOpen: null,
        sn: null,
        boxType: null,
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
      this.title = "添加柜格";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getCabinetItem(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改柜格";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCabinetItem(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCabinetItem(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除柜格编号为"' + ids + '"的数据项？').then(function() {
        return delCabinetItem(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CabinetItem/export', {
        ...this.queryParams
      }, `CabinetItem_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
