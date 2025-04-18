<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="待审批" name="1">
          <transition name="tab-fade">
            <div v-if="activeName === '1'" :key="'tab1'">
          <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="inoutNumber">
              <el-input
                v-model="queryParams.inoutNumber"
                placeholder="请输入申请单号"
                clearable
              />
            </el-form-item>
            <el-form-item label="申请人" prop="applicant">
              <el-select
              filterable
              placeholder="请选择申请人"
              v-model="queryParams.applicant"
              clearable>
                <el-option 
                v-for="item in seletUser"
                :key="item.userId"
                :label="`${item.nickName} (${item.userName})`"
                :value="item.userId">
                </el-option>
              </el-select>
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
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <!-- <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column> -->
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;" v-if="statusOption.length">
                  {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
                </div>
              </template> -->

              <template slot-scope="scope">
                <dict-tag :options="dict.type.inout_status" :value="scope.row.state" />
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'edit')"
                  v-hasPermi="['approves:inoutApprove:flow']"
                >审批</el-button>
                <el-button
                  v-if="userId == scope.row.applicant"
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'view')"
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
          </transition>
        </el-tab-pane>
        <el-tab-pane label="历史审批" name="2">
          <transition name="tab-fade">
            <div v-if="activeName === '2'" :key="'tab2'">
          <el-form :model="historyParams" ref="historyForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="inoutNumber">
              <el-input
                v-model="historyParams.inoutNumber"
                placeholder="请输入申请单号"
                clearable
              />
            </el-form-item>
            <el-form-item label="申请人" prop="applicant">
              <el-select
              filterable
              placeholder="请选择申请人"
              v-model="historyParams.applicant"
              clearable>
                <el-option 
                v-for="item in seletUser"
                :key="item.userId"
                :label="`${item.nickName} (${item.userName})`"
                :value="item.userId">
                </el-option>
              </el-select>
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
          <el-table v-loading="loading" :data="history.list">
            <el-table-column type="selection" width="55" align="center" />
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="inoutNumber" />
            <el-table-column label="申请标题" align="center" prop="inoutTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <!-- <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column> -->
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;" v-if="statusOption.length">
                  {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
                </div>
              </template> -->

                <template slot-scope="scope">
                  <dict-tag :options="dict.type.inout_status" :value="scope.row.state" />
                </template>

            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'view')"
                >详情</el-button>
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="history.total>0"
            :total="history.total"
            :page.sync="historyParams.pageNum"
            :limit.sync="historyParams.pageSize"
            @pagination="getHistoryList"
          />
          </div>
          </transition>
        </el-tab-pane>
        <el-tab-pane label="抄送我" name="3">
          <transition name="tab-fade">
            <div v-if="activeName === '3'" :key="'tab3'">
          <el-form :model="makeCopyParams" ref="makeCopyForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="inoutNumber">
              <el-input
                v-model="makeCopyParams.inoutNumber"
                placeholder="请输入申请单号"
                clearable
              />
            </el-form-item>
            <el-form-item label="申请人" prop="applicant">
              <el-select
              filterable
              placeholder="请选择申请人"
              v-model="makeCopyParams.applicant"
              clearable>
                <el-option 
                v-for="item in seletUser"
                :key="item.userId"
                :label="`${item.nickName} (${item.userName})`"
                :value="item.userId">
                </el-option>
              </el-select>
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
          <el-table v-loading="loading" :data="makeCopy.list">
            <el-table-column type="selection" width="55" align="center" />
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="inoutNumber" />
            <el-table-column label="申请标题" align="center" prop="inoutTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <!-- <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column> -->
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;" v-if="statusOption.length">
                  {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
                </div>
              </template> -->
              <template slot-scope="scope">
                <dict-tag :options="dict.type.inout_status" :value="scope.row.state" />
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'view')"
                >详情</el-button>
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="makeCopy.total>0"
            :total="makeCopy.total"
            :page.sync="makeCopyParams.pageNum"
            :limit.sync="makeCopyParams.pageSize"
            @pagination="getMakeCopyList"
          />
          </div>
          </transition>
        </el-tab-pane>
    </el-tabs>
    
  </div>
</template>

<script>
import { getExamineInoutList,getExamineInoutRecords, getExamineInoutCopys } from "@/api/carrier/inout";
import { listUser } from "@/api/system/user";
import { listData } from "@/api/system/dict/data";
import { mapGetters } from "vuex";
export default {
  name: "InoutApprove",
  dicts: ['inout_status'],
  data() {
    return {
      activeName:'1',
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
        inoutNumber: '',
        applicant:'',
      },
      historyParams: {
        pageNum: 1,
        pageSize: 10,
        inoutNumber: '',
        applicant:'',
      },
      history: {
        list: [],
        total:0
      },
      makeCopyParams: {
        pageNum: 1,
        pageSize: 10,
        inoutNumber: '',
        applicant:'',
      },
      makeCopy: {
        list: [],
        total:0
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
    this.getlistUser();
    this.getList();
    this.getHistoryList();
    this.getMakeCopyList();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('borrow_status')
  },
  methods: {
    handleClick(tab, event) {
      switch (tab.name) {
        case '1':
        this.getList();
          break;
        case '2':
          this.getHistoryList();
          break;
        case '3':
          this.getMakeCopyList();
          break;
      }
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async getMakeCopyList() {
      this.loading = true;
      let res = await getExamineInoutCopys(this.makeCopyParams)
      this.makeCopy.list = res.rows;
      this.makeCopy.total = res.total;
      this.loading = false;
    },
    async getHistoryList() {
      this.loading = true;
      let res = await getExamineInoutRecords(this.historyParams)
      this.history.list = res.rows;
      this.history.total = res.total;
      this.loading = false;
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
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows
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
      switch (this.activeName) {
        case '1':
          this.queryParams.pageNum = 1;
          this.getList();
          break;
        case '2':
          this.historyParams.pageNum = 1;
          this.getHistoryList();
          break;
        case '3':
          this.makeCopyParams.pageNum = 1;
          this.getMakeCopyList();
          break;
      }
    },
    /** 重置按钮操作 */
    resetQuery() {
      switch (this.activeName) {
        case '1':
          this.resetForm("queryForm");
          break;
        case '2':
          this.resetForm("historyForm");
          break;
        case '3':
        this.resetForm("makeCopyForm");
          break;
      }
      this.handleQuery();
    },
  }
};
</script>
<style lang="scss" scoped>
  ::v-deep .el-tabs__content{
    overflow: visible;
  }

  
::v-deep .tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 1.3s;
}

::v-deep .tab-fade-enter,
.tab-fade-leave-to {
  opacity: 0;
}

</style>
