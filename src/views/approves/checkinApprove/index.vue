<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="待审批" name="1">
        <transition name="tab-fade">
          <div v-if="activeName === '1'" :key="'tab1'">
            <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="110px">
              <el-form-item label="载体名称" prop="name">
                <el-input v-model="queryParams.name" placeholder="请输入载体名称" clearable />
              </el-form-item>
              <el-form-item label="申请人" prop="applicant">
                <el-select filterable placeholder="请选择申请人" v-model="queryParams.applicant" clearable>
                  <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
                    :value="item.userId">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="载体类型" prop="type">
                <el-select placeholder="请选择载体类型" v-model="queryParams.type" clearable>
                  <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="密级" prop="securityLevel">
                <el-select placeholder="请选择密级" v-model="queryParams.securityLevel" clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <!-- <el-form-item label="审批状态" prop="applyStatus">
                <el-select
                placeholder="请选择审批状态"
                v-model="queryParams.applyStatus">
                  <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                  </el-option>
                </el-select>
              </el-form-item> -->
              <el-form-item label="创建时间" prop="date">
                <el-date-picker v-model="queryParams.date" type="datetimerange" range-separator="至"
                  value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
                </el-date-picker>
              </el-form-item>
              <el-form-item style="margin-left: 12px;">
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table v-loading="loading" :data="checkinList">
              <!-- <el-table-column type="selection" width="55" align="center" /> -->
              <el-table-column type="index" label="序号" width="50" align="center" />
              <el-table-column label="载体名称" align="center" prop="name" />
              <el-table-column label="申请人" align="center" prop="applicantName" />
              <!-- <el-table-column label="审批人" align="center" prop="responsiblePerson" /> -->
              <el-table-column label="载体类型" align="center" prop="typeName" />
              <el-table-column label="保密级别" align="center" prop="securityLevelName" />
              <el-table-column label="状态" align="center" prop="applyStatus">
                <template slot-scope="{row}">
                  <template v-if="row.applyStatus === 0">
                    <el-tag>审批中</el-tag>
                  </template>
                  <template v-else>
                    <el-tag type="success">审批完成</el-tag>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="创建时间" align="center" prop="createTime" />
              <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="handleApprove(scope.row, 'edit')"
                    v-hasPermi="['approves:checkinApprove:flow']">审批</el-button>
                  <el-button v-if="userId == scope.row.applicant" size="mini" type="text"
                    @click="handleApprove(scope.row, 'view')">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
              :limit.sync="queryParams.pageSize" @pagination="getList" />
          </div>
        </transition>
      </el-tab-pane>
      <el-tab-pane label="历史审批" name="2">
        <transition name="tab-fade">
          <div v-if="activeName === '2'" :key="'tab2'">
            <el-form :model="historyParams" ref="historyForm" size="small" :inline="true" label-width="110px">
              <el-form-item label="载体名称" prop="name">
                <el-input v-model="historyParams.name" placeholder="请输入载体名称" clearable />
              </el-form-item>
              <el-form-item label="申请人" prop="applicant">
                <el-select filterable placeholder="请选择申请人" v-model="historyParams.applicant" clearable>
                  <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
                    :value="item.userId">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="载体类型" prop="type">
                <el-select placeholder="请选择载体类型" v-model="historyParams.type" clearable>
                  <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="密级" prop="securityLevel">
                <el-select placeholder="请选择密级" v-model="historyParams.securityLevel" clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <!-- <el-form-item label="审批状态" prop="applyStatus">
            <el-select
            placeholder="请选择审批状态"
            v-model="queryParams.applyStatus">
              <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
              </el-option>
            </el-select>
          </el-form-item> -->
              <el-form-item label="创建时间" prop="date">
                <el-date-picker v-model="queryParams.date" type="datetimerange" range-separator="至"
                  value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
                </el-date-picker>
              </el-form-item>
              <el-form-item style="margin-left: 12px;">
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table v-loading="loading" :data="history.list">
              <!-- <el-table-column type="selection" width="55" align="center" /> -->
              <el-table-column type="index" label="序号" width="50" align="center" />
              <el-table-column label="载体名称" align="center" prop="name" />
              <el-table-column label="申请人" align="center" prop="applicantName" />
              <!-- <el-table-column label="审批人" align="center" prop="responsiblePerson" /> -->
              <el-table-column label="载体类型" align="center" prop="typeName" />
              <el-table-column label="保密级别" align="center" prop="securityLevelName" />
              <el-table-column label="状态" align="center" prop="applyStatus">
                <!--            <template slot-scope="{row}">-->
                <!--              <div  style="color: #07c854;">{{ row.applyStatus == -1? '已撤销' : row.applyStatus == 0? '审批中' : row.applyStatus == 1? '审批完成' :  '驳回'}}</div>-->

                <!--            </template>-->
                <template slot-scope="scope">
                  <dict-tag :options="dict.type.order_apply_status" :value="scope.row.applyStatus" />
                </template>
              </el-table-column>
              <el-table-column label="创建时间" align="center" prop="createTime" />
              <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                <template slot-scope="scope">
                  <!-- <el-button
                size="mini"
                type="text"
                @click="handleApprove(scope.row,'edit')"
                v-hasPermi="['approves:checkinApprove:flow']"
              >审批</el-button> -->
                  <el-button size="mini" type="text" @click="handleApprove(scope.row, 'view')">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <pagination v-show="history.total > 0" :total="history.total" :page.sync="historyParams.pageNum"
              :limit.sync="historyParams.pageSize" @pagination="getListHistory" />
          </div>
        </transition>
      </el-tab-pane>
      <el-tab-pane label="抄送我" name="3">
        <transition name="tab-fade">
          <div v-if="activeName === '3'" :key="'tab3'">
            <el-form :model="makeCopyParams" ref="makeCopyForm" size="small" :inline="true" label-width="110px">
              <el-form-item label="载体名称" prop="name">
                <el-input v-model="makeCopyParams.name" placeholder="请输入载体名称" clearable />
              </el-form-item>
              <el-form-item label="申请人" prop="applicant">
                <el-select filterable placeholder="请选择申请人" v-model="makeCopyParams.applicant" clearable>
                  <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
                    :value="item.userId">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="载体类型" prop="type">
                <el-select placeholder="请选择载体类型" v-model="makeCopyParams.type" clearable>
                  <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="密级" prop="securityLevel">
                <el-select placeholder="请选择密级" v-model="makeCopyParams.securityLevel" clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <!-- <el-form-item label="审批状态" prop="applyStatus">
            <el-select
            placeholder="请选择审批状态"
            v-model="queryParams.applyStatus">
              <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
              </el-option>
            </el-select>
          </el-form-item> -->
              <el-form-item label="创建时间" prop="date">
                <el-date-picker v-model="queryParams.date" type="datetimerange" range-separator="至"
                  value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
                </el-date-picker>
              </el-form-item>
              <el-form-item style="margin-left: 12px;">
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table v-loading="loading" :data="makeCopy.list">
              <!-- <el-table-column type="selection" width="55" align="center" /> -->
              <el-table-column type="index" label="序号" width="50" align="center" />
              <el-table-column label="载体名称" align="center" prop="name" />
              <el-table-column label="申请人" align="center" prop="applicantName" />
              <!-- <el-table-column label="审批人" align="center" prop="responsiblePerson" /> -->
              <el-table-column label="载体类型" align="center" prop="typeName" />
              <el-table-column label="保密级别" align="center" prop="securityLevelName" />
              <el-table-column label="状态" align="center" prop="applyStatus">
                <template slot-scope="{row}">
                  <div style="color: #07c854;"> {{ row.applyStatus == 0 ? '审批中' : '审批完成' }}</div>
                </template>
              </el-table-column>
              <el-table-column label="创建时间" align="center" prop="createTime" />
              <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                <!-- <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="handleApprove(scope.row, 'view')">详情</el-button>
                </template> -->
                <template slot-scope="scope">
                  <dict-tag :options="dict.type.order_apply_status" :value="scope.row.applyStatus" />
                </template>
              </el-table-column>
            </el-table>
            <pagination v-show="makeCopy.total > 0" :total="makeCopy.total" :page.sync="makeCopyParams.pageNum"
              :limit.sync="makeCopyParams.pageSize" @pagination="getMakeCopyList" />
          </div>
        </transition>
      </el-tab-pane>
    </el-tabs>

  </div>
</template>

<script>
import { listCheckin, getSelectCarrCheckinFlowList, getCarrCheckinFlowReccordList, getCarrCheckinCopyToReccordList } from "@/api/carrier/checkin";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { mapGetters } from "vuex";
import Template from "@/views/flow/template/index.vue";
export default {
  name: "CheckinApprove",
  components: { Template },
  dicts: ['order_apply_status'],
  data() {
    return {
      activeName: '1',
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
        type: null,
        name: null,
        applicant: null,
        securityLevel: null,
        date: [],
      },
      statusOptions: [
        { label: '审批中', value: 0 },
        { label: '审批完成', value: 1 },
      ],
      carrierOptions: [],
      secrecyLevel: [],
      seletUser: [],
      historyParams: {
        pageNum: 1,
        pageSize: 10,
        type: null,
        name: null,
        applicant: null,
        securityLevel: null,
        date: [],
      },
      history: {
        list: [],
        total: 0,
      },
      makeCopy: {
        list: [],
        total: 0,
      },
      makeCopyParams: {
        pageNum: 1,
        pageSize: 10,
        type: null,
        name: null,
        applicant: null,
        securityLevel: null,
        date: [],
      }
    };
  },
  created() {
    this.getList();
    this.getListHistory();
    this.getMakeCopyList();
    this.listData();
    this.getlistUser();
  },
  computed: {
    ...mapGetters(['userId'])
  },
  activated() {
    let { refresh } = this.$route.params
    if (refresh) this.getList()
  },
  methods: {
    handleClick(tab, event) {
      switch (tab.name) {
        case '1':
          this.getList();
          break;
        case '2':
          this.getListHistory();
          break;
        case '3':
          this.getMakeCopyList();
          break;
      }
    },
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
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
    async getMakeCopyList() {
      this.loading = true;
      let params = {
        ...this.makeCopyParams,
        startTime: this.makeCopyParams.date.length ? this.makeCopyParams.date[0] : '',
        endTime: this.makeCopyParams.date.length ? this.makeCopyParams.date[1] : '',
      }
      delete params.date
      let res = await getCarrCheckinCopyToReccordList(params)
      this.makeCopy.list = res.rows
      this.makeCopy.total = res.total
      this.loading = false;
    },
    async getListHistory() {
      this.loading = true;
      let params = {
        ...this.historyParams,
        startTime: this.historyParams.date.length ? this.historyParams.date[0] : '',
        endTime: this.historyParams.date.length ? this.historyParams.date[1] : '',
      }
      delete params.date
      let res = await getCarrCheckinFlowReccordList(params)
      this.history.list = res.rows
      this.history.total = res.total
      this.loading = false;
    },

    /** 查询载体登记申请列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        startTime: this.queryParams.date.length ? this.queryParams.date[0] : '',
        endTime: this.queryParams.date.length ? this.queryParams.date[1] : '',
      }
      delete params.date
      getSelectCarrCheckinFlowList(params).then(response => {
        this.checkinList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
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
          this.getListHistory();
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
          this.queryParams.date = []
          break;
        case '2':
          this.resetForm("historyForm");
          this.historyParams.date = []
          break;
        case '3':
          this.resetForm("makeCopyForm");
          this.makeCopyParams.date = [];
          break;
      }
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 修改按钮操作 */
    handleApprove(row, type) {
      // this.$router.push(`/carrier/approvalPage/index/${row.id}`)
      this.$router.push({
        path: '/checkinApprove/approve',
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
<style lang="scss" scoped>
::v-deep .el-tabs__content {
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
