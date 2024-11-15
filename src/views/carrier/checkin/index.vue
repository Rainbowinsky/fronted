<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="110px">
      <el-form-item label="载体名称" prop="code">
        <el-input
          v-model="queryParams.code"
          placeholder="请输入载体名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input
          v-model="queryParams.applicant"
          placeholder="请输入申请人"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请人" prop="responsiblePerson">
        <el-select
        filterable
        placeholder="请选择申请人"
        v-model="queryParams.responsiblePerson"
        clearable>
          <el-option 
          v-for="item in seletUser"
          :key="item.userId"
          :label="item.userName"
          :value="item.userId">
          </el-option>
        </el-select>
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
      <el-form-item label="密级" prop="securityLevel">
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
      <el-form-item label="创建时间" prop="createTime"></el-form-item>
        <el-date-picker
          v-model="queryParams.date"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期">
        </el-date-picker>
      <el-form-item style="margin-left: 12px;">
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:checkin:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->
    <el-table v-loading="loading" :data="checkinList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column type="index" label="序号" width="50" align="center" />
      <el-table-column label="载体名称" align="center" prop="name" />
      <el-table-column label="申请人" align="center" prop="applicantName" />
      <!-- <el-table-column label="审批人" align="center" prop="responsiblePerson" /> -->
      <el-table-column label="载体类型" align="center" prop="typeName" />
      <el-table-column label="保密级别" align="center" prop="securityLevelName" />
      <el-table-column label="状态" align="center" prop="processFlag">
        <template slot-scope="{row}">
          <div> {{ row.applyStatus==0? '审批中' : '审批完成' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleApprove(scope.row,'edit')"
            v-if="userId !== scope.row.userId && flowApprove"
            v-hasPermi="['carrier:checkin:edit']"
          >审批</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleApprove(scope.row,'view')"
            v-else
          >详情</el-button>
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
  </div>
</template>

<script>
import { listCheckin, getCheckin, delCheckin, addCheckin, updateCheckin } from "@/api/carrier/checkin";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { mapGetters } from "vuex";
export default {
  name: "Checkin",
  data() {
    return {
      flowApprove: false, // 默认记录页面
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
      // 载体登记申请表格数据
      checkinList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        code: null,
        applyNumber: null,
        applyTitle: null,
        purpose: null,
        applicant: null,
        level: null,
        applyType: null,
        applyDate: null,
        state: null,
        processFlag: null,
        applicantDeptName: null,
        instanceId: null,
      },
      carrierOptions: [],
      secrecyLevel:[],
      seletUser:[],
    };
  },
  created() {
    this.getList();
    this.listData();
    this.getlistUser();
    console.log(this.$route,'this.$route')
  },
  computed: {
    ...mapGetters(['userId']) 
  },
  activated(){
    this.getList();
    let { path } = this.$route
    this.flowApprove = path === '/apply/checkin'
    console.log(this.$route,'this.$route')
  },
  methods: {
    async getlistUser() {
      let req = await listUser()
      this.seletUser = req.rows
      // this.seletUser = req.rows.map(e=>{
      //   return {
      //     ...e,
      //     copyUserName: `${e.nickName} (${e.userName})`
      //   }
      // })
    },
    // 查询字典
    async listData() {
      let res = await listData({ dictType: 'carrier_type' })
      this.carrierOptions = res.rows
      let req = await listData({ dictType: 'secrecy_level' })
      this.secrecyLevel = req.rows
    },
    /** 查询载体登记申请列表 */
    getList() {
      this.loading = true;
      listCheckin(this.queryParams).then(response => {
        this.checkinList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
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
    /** 修改按钮操作 */
    handleApprove(row,type) {
      // this.$router.push(`/carrier/approvalPage/index/${row.id}`)
      this.$router.push({
        path: '/checkin/approve/index',
        query: {
          id: row.id,
          viewType: type
        }
      })
      // this.$router.push("/carrier/approvalPage/index/" + id);
      // const id = row.id || this.ids
      // getCheckin(id).then(response => {
      //   this.form = response.data;
      //   this.open = true;
      //   this.title = "修改载体登记申请";
      // });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/checkin/export', {
        ...this.queryParams
      }, `checkin_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
