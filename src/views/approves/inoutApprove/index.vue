<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="inoutNumber">
        <el-input
          v-model="queryParams.inoutNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <!-- <el-form-item label="申请类型" prop="level">
        <el-select
        filterable
        placeholder="请选择申请类型"
        v-model="queryParams.level"
        clearable>
          <el-option 
          v-for="item in levelOption"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item> -->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="inoutList">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="编号" align="center" prop="number" /> -->
      <el-table-column label="申请单号" align="center" prop="inoutNumber" />
      <el-table-column label="申请标题" align="center" prop="inoutTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <!-- <el-table-column label="申请类型" align="center" prop="level" >
        <template slot-scope="{row}">
          <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
      <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
      <el-table-column label="状态" align="center" prop="state">
        <template slot-scope="{row}">
          <div style="color: #07c854;" v-if="statusOption.length">
            {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            v-if="userId !== scope.row.userId"
            @click="handleApprove(scope.row,'edit')"
            v-hasPermi="['approves:inoutApprove:flow']"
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
import { getExamineInoutList } from "@/api/carrier/inout";
import { listData } from "@/api/system/dict/data";
import { mapGetters } from "vuex";
export default {
  name: "InoutApprove",
  data() {
    return {
      // 遮罩层
      loading: true,
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 载体出入申请表格数据
      inoutList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        // code:'',
      },
      statusOption:[],
      carrierOptions: [],
      levelOption:[],
      secrecyLevel: [],
      seletUser:[],
      dialogForm: {},
      borrowPages: {
        pageNum: 1,
        pageSize: 10,
        total:0
      },
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total:0
      },
      // 表单参数
      form: {
        inoutNumber:'',
        inoutTitle:'',
        purpose:'',
        inoutDate:'',
        actualInoutDate: '',
        inoutDetails:[],
        remark:'',
      },
      // 表单校验
      rules: {
        inoutNumber: [
          { required: true, message: "申请单号不能为空", trigger: "blur" }
        ],
        inoutTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        inoutDate: [
          { required: true, message: "预计带出时间不能为空", trigger: "blur" }
        ],
        actualInoutDate: [
          { required: true, message: "预计归还时间不能为空", trigger: "blur" }
        ],
        doorId: [
          { required: true, message: "外出通道门不能为空", trigger: "change" }
        ],
        purpose: [
          { required: true, message: "用途不能为空", trigger: "blur" }
        ],
      },
    };
  },
  computed: {
    ...mapGetters(['userId']),
  },
  activated() {
    let { refresh } = this.$route.params
    if (refresh) this.getList()
  },
  async created() {
    this.getList();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('borrow_status')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      getExamineInoutList(this.queryParams).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 审批
    handleApprove(row,type) {
      this.$router.push({
        path: '/inoutApprove/approve',
        query: {
          id: row.id,
          viewType: type
        }
      })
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
  }
};
</script>
