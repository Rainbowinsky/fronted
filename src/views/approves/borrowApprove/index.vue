<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="待审批" name="1">
          <transition name="tab-fade">
            <div v-if="activeName === '1'" :key="'tab1'">
          <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="68px">
            <el-form-item label="申请单号" prop="borrowNumber">
              <el-input
                v-model="queryParams.borrowNumber"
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
            <el-form-item label="申请类型" prop="level">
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
            </el-form-item>
            <el-form-item label="借阅状态" prop="state">
              <el-select v-model="queryParams.state" clearable placeholder="请选择借阅状态">
                <el-option
                v-for="item in statusOption"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="borrowList">
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="borrowNumber" />
            <el-table-column label="申请标题" align="center" prop="borrowTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column>
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="borrowDate" width="180">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.borrowDate, '{y}-{m}-{d}') }}</span>
              </template>
            </el-table-column>
            <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}">
                <el-tag style="color: #07c854;" v-if="statusOption.length">
                  {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
                </el-tag>
              </template> -->
              <template slot-scope="scope">
                <dict-tag  v-if="statusOption.length" :options="dict.type.borrow_status" :value="scope.row.state" />
              </template>


            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'edit')"
                  v-hasPermi="['approves:distributeApprove:flow']"
                >审批</el-button>
                <el-button
                  v-if="userId == scope.row.applicant"
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'view')"
                >详情</el-button>
              </template>
                <!-- @click="handleApprove(scope.row,'view')" -->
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
          <el-form :model="historyParams" ref="historyForm" size="small" :inline="true" label-width="68px">
            <el-form-item label="申请单号" prop="borrowNumber">
              <el-input
                v-model="historyParams.borrowNumber"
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
            <el-form-item label="申请类型" prop="level">
              <el-select
              filterable
              placeholder="请选择申请类型"
              v-model="historyParams.level"
              clearable>
                <el-option
                v-for="item in levelOption"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="借阅状态" prop="state">
              <el-select v-model="historyParams.state" clearable placeholder="请选择借阅状态">
                <el-option
                v-for="item in statusOption"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="history.list">
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="borrowNumber" />
            <el-table-column label="申请标题" align="center" prop="borrowTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column>
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="borrowDate" width="180">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.borrowDate, '{y}-{m}-{d}') }}</span>
              </template>
            </el-table-column>
            <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}"> -->
                <!-- 后端要求暂时写死 -->
                <!-- <div style="color: #07c854;" v-if="statusOption.length"> -->
                  <!-- {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }} -->
                    <!-- 审批完成 -->
                <!-- </div> -->
                <template slot-scope="scope">
                  <dict-tag  v-if="statusOption.length" :options="dict.type.borrow_status" :value="scope.row.state" />
                </template>

              <!-- </template> -->
            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <!-- <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'edit')"
                  v-hasPermi="['approves:distributeApprove:flow']"
                >审批</el-button> -->
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'view')"
                >详情</el-button>
              </template>
                <!-- @click="handleApprove(scope.row,'view')" -->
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
            <el-form-item label="申请单号" prop="borrowNumber">
              <el-input
                v-model="makeCopyParams.borrowNumber"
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
            <el-form-item label="申请类型" prop="level">
              <el-select
              filterable
              placeholder="请选择申请类型"
              v-model="makeCopyParams.level"
              clearable>
                <el-option
                v-for="item in levelOption"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="借阅状态" prop="state">
              <el-select v-model="makeCopyParams.state" clearable placeholder="请选择借阅状态">
                <el-option
                v-for="item in statusOption"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="makeCopy.list">
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="borrowNumber" />
            <el-table-column label="申请标题" align="center" prop="borrowTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="申请类型" align="center" prop="level" >
              <template slot-scope="{row}">
                <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
              </template>
            </el-table-column>
            <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
            <el-table-column label="预计申领日期" align="center" prop="borrowDate" width="180">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.borrowDate, '{y}-{m}-{d}') }}</span>
              </template>
            </el-table-column>
            <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}"> -->
                <!-- 后端要求暂时写死 -->
                <!-- <div style="color: #07c854;" v-if="statusOption.length"> -->
                  <!-- {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }} -->
                    <!-- 审批完成 -->
                <!-- </div> -->
              <!-- </template> -->
              <template slot-scope="scope">
                <dict-tag  v-if="statusOption.length" :options="dict.type.borrow_status" :value="scope.row.state" />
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
import { listBorrow, addBorrow, postBorrowSave,getExamineBorrowRecords,getExamineBorrowCopys } from "@/api/carrier/borrow";
import { getExamineList } from "@/api/approve/index";
import { listUser } from "@/api/system/user";
import { listData } from "@/api/system/dict/data";
import { mapGetters } from "vuex";
export default {
  name: "BorrowApprove",
  // dicts: ['borrow_status'],
  dicts: ['borrow_status'],
  data() {
    return {
      activeName:'1',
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
      borrowList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      bizCodeOption: [],
      statusOption:[],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        state: '',
        applicant:'',
        borrowNumber: '',
        level:'',
      },
      historyParams: {
        pageNum: 1,
        pageSize: 10,
        state: '',
        applicant:'',
        borrowNumber: '',
        level:'',
      },
      history: {
        list: [],
        total:0,
      },
      makeCopyParams: {
        pageNum: 1,
        pageSize: 10,
        state: '',
        applicant:'',
        borrowNumber: '',
        level:'',
      },
      makeCopy: {
        list: [],
        total:0,
      },
      // 表单参数
      form: {
        borrowNumber:'',
        borrowTitle:'',
        // applicant:'',
        allowInout: '',
        borrowDate: '',
        purpose: '',
        level:'',
        returnDate: '',
        doorId: '',
        applicantName:'',
        borrowDetails:[],
      },
      // 表单校验
      seletUser: [],
      secrecyLevel:[],
      carrierOptions: [],
      carrierStatusOption:[],
      outDoorsOption: [],
      levelOption:[],
      disabled: false,
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel:'',
      },
      carrier: {
        regionCode:'',
        list: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
      },
    };
  },
  computed: {
    ...mapGetters(['userId'])
  },
  activated() {
    let { refresh } = this.$route.params
    if (refresh) this.getList()
  },
  async created() {
    this.getlistUser()
    this.getList();
    this.getHistoryList();
    this.getMakeCopyList();

    // this.bizCodeOption = await this.getlistData('biz_code')
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('borrow_status')
    this.carrierStatusOption = await this.getlistData('borrow_carrier_status')
    this.levelOption = await this.getlistData('borrow_level')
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
      let res = await getExamineBorrowCopys(this.makeCopyParams)
      this.makeCopy.list = res.rows;
      this.makeCopy.total = res.total;
      this.loading = false;
    },
    async getHistoryList() {
      this.loading = true;
      let res = await getExamineBorrowRecords(this.historyParams)
      this.history.list = res.rows;
      this.history.total = res.total;
      this.loading = false;
    },
    /** 查询借阅申请列表 */
    getList() {
      this.loading = true;
      getExamineList(this.queryParams).then(response => {
        this.borrowList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 表单重置
    reset() {
      this.form = {
        borrowNumber:'',
        borrowTitle:'',
        // applicant: '',
        applicantName:'',
        allowInout: '',
        borrowDate: '',
        purpose:'',
        returnDate: '',
        doorId: '',
        level:'',
        borrowDetails:[],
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

      // if (this.activeName == '1') {
      //   this.queryParams.pageNum = 1;
      //   this.getList();
      // } else {
      //   this.historyParams.pageNum = 1;
      //   this.getHistoryList();
      // }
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
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 99999 })
      this.seletUser = req.rows
    },

    // 保存草稿
    handleSave() {
      this.$refs["form"].validate(async(valid) => {
        if (valid) {
          let params = {
            ...this.form,
            borrowDetails: this.form.borrowDetails.map(item => {
              return {
                ...item,
                carrierId: item.id,
                id:'',
              }
            })
          }
          let res = await postBorrowSave(params)
          console.log(res,'resres')
          this.$modal.msgSuccess("保存成功成功");
          this.open = false;
          this.getList();
        }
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
      Promise.all(["form", "form1"].map(item => this.validForm(item))).then(() => {
        let params = {
          ...this.form,
          borrowDetails: this.form.borrowDetails.map(item => {
            return {
              ...item,
              carrierId: item.id,
              carrierName: item.name,
              carrierSn: item.number,
              stateName:item.statusName,
              id:'',
            }
          })
        }
        addBorrow(params).then(response => {
          this.$modal.msgSuccess("新增成功");
          this.open = false;
          this.getList();
        });
      }).catch(() => { })
    },

    handleApprove(row,type) {
      this.$router.push({
        path: '/borrowApprove/approve',
        query: {
          id: row.id,
          viewType: type
        }
      })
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
