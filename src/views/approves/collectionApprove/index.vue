<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="待审批" name="1">
        <transition name="tab-fade">
          <div v-if="activeName === '1'" :key="'tab1'">
        <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="68px">
          <el-form-item label="申请单号" prop="applyNumber">
            <el-input
              v-model="queryParams.applyNumber"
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
            <el-select v-model="queryParams.level" clearable placeholder="请选择申请类型">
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
        <el-table v-loading="loading" :data="distributeList" @selection-change="handleSelectionChange">
          <!-- <el-table-column type="selection" width="55" align="center" /> -->
          <!-- <el-table-column label="编号" align="center" prop="code" /> -->
          <el-table-column label="申请单号" align="center" prop="applyNumber" />
          <el-table-column label="申请标题" align="center" prop="applyTitle" />
          <el-table-column label="申请用途" align="center" prop="purpose" />
          <el-table-column label="申请类型" align="center" prop="levelName" >
          </el-table-column>
          <el-table-column label="申请人" align="center" prop="applicantName" />
          <el-table-column label="经办人" align="center" prop="operators" />
          <el-table-column label="预计申请时间" align="center" prop="captureDate" />
          <el-table-column label="状态" align="center" prop="state" >
            <!-- <template slot-scope="{row}">
              <div style="color: #07c854;">{{ row.stateName }}</div>
            </template> -->

            <template slot-scope="scope">
              <dict-tag :options="dict.type.capture_status" :value="scope.row.state" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                @click="handleApprove(scope.row,'edit')"
                v-hasPermi="['approves:collectionApprove:flow']"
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
      <el-tab-pane label="审批历史" name="2">
        <transition name="tab-fade">
          <div v-if="activeName === '2'" :key="'tab2'">
        <el-form :model="historyParams" ref="historyForm" size="small" :inline="true" label-width="68px">
          <el-form-item label="申请单号" prop="applyNumber">
            <el-input
              v-model="historyParams.applyNumber"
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
            <el-select v-model="queryParams.level" clearable placeholder="请选择申请类型">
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
          <!-- <el-table-column type="selection" width="55" align="center" /> -->
          <!-- <el-table-column label="编号" align="center" prop="code" /> -->
          <el-table-column label="申请单号" align="center" prop="applyNumber" />
          <el-table-column label="申请标题" align="center" prop="applyTitle" />
          <el-table-column label="申请用途" align="center" prop="purpose" />
          <!-- <el-table-column label="申请类型" align="center" prop="levelName" /> -->
          <el-table-column label="申请类型" align="center" prop="levelName" >
          </el-table-column>
          <el-table-column label="申请人" align="center" prop="applicantName" />
          <el-table-column label="经办人" align="center" prop="operators" />
          <el-table-column label="预计申请时间" align="center" prop="captureDate" />
          <el-table-column label="状态" align="center" prop="stateName" >
            <!-- <template slot-scope="{row}">
              <div style="color: #07c854;">{{ row.stateName }}</div>
            </template> -->

            <template slot-scope="scope">
              <dict-tag :options="dict.type.capture_status" :value="scope.row.state" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
            <template slot-scope="scope">
              <!-- <el-button
                size="mini"
                type="text"
                @click="handleApprove(scope.row,'edit')"
                v-hasPermi="['approves:collectionApprove:flow']"
              >审批</el-button> -->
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
        <el-form :model="makeCopyParams" ref="makeCopyForm" size="small" :inline="true" label-width="68px">
          <el-form-item label="申请单号" prop="applyNumber">
            <el-input
              v-model="makeCopyParams.applyNumber"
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
            <el-select v-model="queryParams.level" clearable placeholder="请选择申请类型">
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
          <!-- <el-table-column type="selection" width="55" align="center" /> -->
          <!-- <el-table-column label="编号" align="center" prop="code" /> -->
          <el-table-column label="申请单号" align="center" prop="applyNumber" />
          <el-table-column label="申请标题" align="center" prop="applyTitle" />
          <el-table-column label="申请用途" align="center" prop="purpose" />
          <el-table-column label="申请类型" align="center" prop="levelName" >
          </el-table-column>
          <el-table-column label="申请人" align="center" prop="applicantName" />
          <el-table-column label="经办人" align="center" prop="operators" />
          <el-table-column label="预计申请时间" align="center" prop="captureDate" />
          <el-table-column label="状态" align="center" prop="stateName" >
            <template slot-scope="scope">
              <dict-tag :options="dict.type.capture_status" :value="scope.row.state" />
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
import { postCaptureFlowList, getcaptureInfo, addDistribute, postCaptureFlowReccordList, postCaptureFlowCopyToReccordList } from "@/api/capture/index";
// import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { mapGetters } from "vuex";
export default {
  name: "CollectionApprove",
  dicts: ['capture_status'],
  data() {
    return {
      activeName: "1",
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
      // 载体分发申请表格数据
      distributeList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      disabled: false,
      levelOption: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        applyNumber: '',
        applicant:'',
      },
      historyParams: {
        pageNum: 1,
        pageSize: 10,
        applicant:'',
        applyNumber: '',
      },
      history: {
        list: [],
        total: 0,
      },
      carrierOptions: [],
      secrecyLevel:[],
      statusOption: [],
      seletUser: [],
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel:'',
      },
      // 表单参数
      form: {
        applyNumber: '',
        applyTitle: '',
        purpose: '',
        level:'',
        distributeDate: '',
        actualDistributeDate: '',
        remark:'',    
        distributeDetailList:[],
      },
      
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
      makeCopy: {
        list: [],
        total: 0,
      },
      makeCopyParams: {
        pageNum: 1,
        pageSize: 10,
        applicant:'',
        applyNumber: '',
      }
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
    this.getHistoryList();
    this.getMakeCopyList();
    this.getlistUser();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('borrow_status')
    this.levelOption = await this.getlistData('distribute_level')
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
    async getlistUser() {
      let req = await listUser({pageNum: 1, pageSize: 9999})
      this.seletUser = req.rows
    },
    async getMakeCopyList() {
      this.loading = true;
      let res = await postCaptureFlowCopyToReccordList({ ...this.makeCopyParams})
      this.makeCopy.list = res.rows;
      this.makeCopy.total = res.total;
      this.loading = false;
    },
    async getHistoryList() {
      this.loading = true;
      let res = await postCaptureFlowReccordList({ ...this.historyParams})
      this.history.list = res.rows;
      this.history.total = res.total;
      this.loading = false;
    },
    /** 查询载体分发申请列表 */
    getList() {
      this.loading = true;
      postCaptureFlowList({ ...this.queryParams}).then(response => {
        this.distributeList = response.rows;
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
        applyNumber: '',
        applyTitle: '',
        purpose: '',
        level:'',
        distributeDate: '',
        actualDistributeDate: '',
        remark:'',    
        distributeDetailList:[],
      };
      this.disabled = false;
      this.resetForm("form");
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    handleCarrierQuery() {
      this.getScopeCarrier()
    },
    resetCarrierQuery() {
      Object.keys(this.dialogForm).forEach(key => {
        this.dialogForm[key] = ''
      })
    },
    async getOutDoors() {
      let res = await getOutDoors()
      this.outDoorsOption = res.rows || []
    },
    async getScopeCarrier() {
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm,distributeStatusList:['1','2']})
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
        if (this.form.distributeDetailList.length) {
          this.$nextTick(() => {
            this.settoggleRowSelection()
          })
        }
      }
    },
    settoggleRowSelection() {
      this.form.distributeDetailList.forEach(item => {
        let idx = this.carrier.list.findIndex(e => e.id == item.id || e.id == item.carrierId)
        if (idx > -1) {
          if(this.$refs.userTable) {
            this.$refs.userTable.toggleRowSelection(this.carrier.list[idx], true)
          }
        }
      })
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.getOutDoors();
      this.getScopeCarrier();
      this.reset();
      this.open = true;
      this.title = "添加分发申请";
    },
    // 审批
    handleApprove(row,type) {
      this.$router.push({
        path: '/collectionApprove/approve',
        query: {
          id: row.id,
          viewType: type
        }
      })
    },
    /** 修改按钮操作 */
    async handleUpdate(row,type) {
      this.disabled = type == 'view'
      this.getlistUser();
      this.getOutDoors();
      if (type !== 'view') {
        await this.getScopeCarrier();
      }
      const id = row.id || this.ids
      getcaptureInfo(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = type == 'view'? "查看" : "修改";
      });
    },
    validForm(formRef) {
      return new Promise((resovle, reject) => {
        this.$refs[formRef].validate(valid => {
          if (valid) {
            resovle()
          } else {
            reject()
          }
        })
      })
    },
    /** 提交按钮 */
    submitForm() {
      Promise.all(["form","form1"].map(item=> this.validForm(item))).then(() => {
        let params = {
          ...this.form,
          distributeDetailList: this.carrier.list.filter(e => e.distributeTo).map(key => {
            return {
              ...key,
              carrierSn: key.number,
              carrierId: key.id,
              id:'',
            }
          })
        }
        if(params.distributeDetailList.length == 0) return this.$modal.msgError("请选择分发人")
        addDistribute(params).then(response => {
          this.$modal.msgSuccess("新增成功");
          this.open = false;
          this.getList();
        });
      })
    },
    selectUserChange(value,row) {
      let distributeToName = this.seletUser.find(e=> e.userId == value).nickName
      this.$set(row,'distributeToName',distributeToName)
    },
    applicantChange(value) {
      this.form.applicantName = this.seletUser.find(e=> e.userId == value).userName
    },
    selectChange(value) {
      this.dialogForm.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/distribute/export', {
        ...this.queryParams
      }, `distribute_${new Date().getTime()}.xlsx`)
    }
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