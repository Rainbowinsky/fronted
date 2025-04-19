<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="inoutNumber">
        <el-input v-model="queryParams.inoutNumber" placeholder="请输入申请单号" clearable />
      </el-form-item>
      <el-form-item label="申请标题" prop="inoutTitle">
        <el-input v-model="queryParams.inoutTitle" placeholder="请输入申请标题" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="inoutList">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="编号" align="center" prop="number" /> -->
      <el-table-column label="申请单号" align="center" prop="inoutNumber" />
      <el-table-column label="申请标题" align="center" prop="inoutTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
      <el-table-column label="状态" align="center" prop="state">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.inout_status" :value="scope.row.state" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="handleApprove(scope.row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />
  </div>
</template>

<script>
import { listInout, getInout, delInout, addInout, updateInout, postExamineRevoke,getExamineInoutRecords } from "@/api/carrier/inout";
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";
import SelectCarrier from "@/components/SelectCarrier/index.vue";

export default {
  name: "InoutRecord",
  dicts: ['inout_status'],
  data() {
    return {
      // 遮罩层
      loading: true,
      dataLoading: true,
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
      // 载体出入申请表格数据
      inoutList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      disabled: false,
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        inoutNumber: '',
        inoutTitle: '',
      },
      pickerStartDate: this.disabledStartDate(),
      pickerEndDate: this.disabledEndDate(),
      carrierOptions: [],
      levelOption: [],
      secrecyLevel: [],
      statusOption: [],
      seletUser: [],
      outDoorsOption: [],
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel: '',
      },
      viewPage: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      // 表单参数
      form: {
        inoutNumber: '',
        inoutTitle: '',
        purpose: '',
        inoutDate: '',
        returnDate: '',
        inoutDetails: [],
        remark: '',
      },
      // 表单校验
      rules: {
        // inoutNumber: [
        //   { required: true, message: "申请单号不能为空", trigger: "blur" }
        // ],
        // inoutTitle: [
        //   { required: true, message: "标题不能为空", trigger: "blur" }
        // ],
        inoutDate: [
          { required: true, message: "预计带出时间不能为空", trigger: "blur" }
        ],
        returnDate: [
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
  components: {
    SelectCarrier
  },
  computed: {
    columnList() {
      console.log(this.form.inoutDetails, 'inoutDetails')
      if (this.form.inoutDetails.length > 0) {
        this.viewPage.total = this.form.inoutDetails.length
        return this.form.inoutDetails.slice((this.viewPage.pageNum - 1) * this.viewPage.pageSize, this.viewPage.pageNum * this.viewPage.pageSize)
      }
    }
  },
  // activated() {
  //   let params = this.$route.params;
  //   if (params.details) {
  //     this.handleUpdate(params,'view')
  //   }
  // },
  async created() {
    this.getList();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('inout_status')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      getExamineInoutRecords(this.queryParams).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    disabledStartDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.returnDate) {
            return time.getTime() > new Date(that.form.returnDate).getTime();
          } else {
            return false
          }
        },
      }
    },
    disabledEndDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.inoutDate) {
            return time.getTime() < new Date(that.form.inoutDate).getTime() - 8.64e7;
          } else {
            return false
          }
        },
      }
    },
    // 取消按钮
    cancel() {
      this.$refs.seltCarrier.resetCarrierQuery()
      this.$refs.seltCarrier.carrier = {
        list: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
      },
        this.$refs.seltCarrier.selectList = []
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        inoutNumber: '',
        inoutTitle: '',
        purpose: '',
        inoutDate: '',
        returnDate: '',
        inoutDetails: [],
        remark: '',
      };
      this.disabled = false;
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
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 99999 })
      this.seletUser = req.rows.map(e => {
        return {
          ...e,
          copyUserName: `${e.nickName} (${e.userName})`
        }
      })
    },
    handleApprove(row) {
      this.$router.push({
        path: '/inoutRecord/inoutDetails',
        query: {
          id: row.id,
        }
      })
    },
    async getScopeCarrier() {
      this.dataLoading = true
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({ pageNum, pageSize, ...this.dialogForm })
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
      this.dataLoading = false
    },
    async getOutDoors() {
      let res = await getOutDoors()
      this.outDoorsOption = res.rows || []
    },
    selectUserChange(value, row) {
      let inoutToName = this.seletUser.find(e => e.userId == value).nickName
      this.$set(row, 'inoutToName', inoutToName)
    },
    selectChange(value) {
      this.dialogForm.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
    },
    handleCarrierQuery() {
      this.carrier.pageNum = 1
      this.getScopeCarrier()
    },
    resetCarrierQuery(refresh) {
      this.resetForm("dialogForm");
      if (refresh) this.handleCarrierQuery()
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/inout/export', {
        ...this.queryParams
      }, `inout_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
