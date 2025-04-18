<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="待审批" name="1">
          <transition name="tab-fade">
            <div v-if="activeName === '1'" :key="'tab1'">
          <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="destructionNumber">
              <el-input
                v-model="queryParams.destructionNumber"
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
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="destructionList">
            <!-- <el-table-column type="selection" width="55" align="center" /> -->
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="destructionNumber" />
            <el-table-column label="申请标题" align="center" prop="destructionTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="预计销毁时间" align="center" prop="destructionDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="state">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;">
                  {{ row.stateName }}
                </div>
              </template> -->

              <template slot-scope="scope">
                <dict-tag :options="dict.type.destruction_status" :value="scope.row.state" />
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'edit')"
                  v-hasPermi="['approves:destructionApprove:flow']"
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
          <el-form :model="historyParams" ref="historyForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="destructionNumber">
              <el-input
                v-model="historyParams.destructionNumber"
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
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="history.list">
            <!-- <el-table-column type="selection" width="55" align="center" /> -->
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="destructionNumber" />
            <el-table-column label="申请标题" align="center" prop="destructionTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="预计销毁时间" align="center" prop="destructionDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="stateName">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;">
                  {{ row.stateName }}
                </div>
              </template> -->
              <template slot-scope="scope">
                <dict-tag :options="dict.type.destruction_status" :value="scope.row.state" />
              </template>

            </el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template slot-scope="scope">
                <!-- <el-button
                  size="mini"
                  type="text"
                  @click="handleApprove(scope.row,'edit')"
                  v-hasPermi="['approves:destructionApprove:flow']"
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
          <el-form :model="makeCopyParams" ref="makeCopyForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="申请单号" prop="destructionNumber">
              <el-input
                v-model="makeCopyParams.destructionNumber"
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
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table v-loading="loading" :data="makeCopy.list">
            <!-- <el-table-column type="selection" width="55" align="center" /> -->
            <!-- <el-table-column label="编号" align="center" prop="number" /> -->
            <el-table-column label="申请单号" align="center" prop="destructionNumber" />
            <el-table-column label="申请标题" align="center" prop="destructionTitle" />
            <el-table-column label="申请人" align="center" prop="applicantName" />
            <el-table-column label="申请用途" align="center" prop="purpose" />
            <el-table-column label="预计销毁时间" align="center" prop="destructionDate" width="180"></el-table-column>
            <el-table-column label="状态" align="center" prop="stateName">
              <!-- <template slot-scope="{row}">
                <div style="color: #07c854;">
                  {{ row.stateName }}
                </div>
              </template> -->

              <template slot-scope="scope">
                <dict-tag :options="dict.type.destruction_status" :value="scope.row.state" />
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
    

    <!-- 添加或修改载体销毁申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" @close="cancel" append-to-body>
      <el-form id="printForm" ref="form" class="class_form" :model="form" :rules="rules" label-width="110px" :inline="true">
        <!-- <el-form-item label="申请单号" prop="destructionNumber">
          <el-input v-model="form.destructionNumber" :disabled="disabled" placeholder="请输入申请单号" />
        </el-form-item> -->
        <el-form-item label="申请标题" prop="destructionTitle">
          <el-input v-model="form.destructionTitle" :disabled="disabled" placeholder="请输入申请标题" />
        </el-form-item>
        <el-form-item label="用途" prop="purpose">
          <el-input v-model="form.purpose" :disabled="disabled" placeholder="请输申请用途" />
        </el-form-item>
        <el-form-item label="预计销毁时间" prop="destructionDate">
          <el-date-picker clearable
            v-model="form.destructionDate"
            type="date"
            value-format="yyyy-MM-dd"
            :disabled="disabled"
            placeholder="请选择">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <h2>销毁载体</h2>
      <div v-if="!disabled">
        <el-form class="class_form" :model="dialogForm" ref="queryForm" size="small" :inline="true" label-width="68px">
          <el-form-item label="载体编号" prop="number">
            <el-input v-model="dialogForm.number" placeholder="请输入载体编号"></el-input>
          </el-form-item>
          <el-form-item label="载体名称" prop="name">
            <el-input v-model="dialogForm.name" placeholder="请输入载体名称"></el-input>
          </el-form-item>
          <el-form-item label="载体类型" prop="type">
            <el-select
            placeholder="请选择载体类型"
            v-model="dialogForm.type"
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
            v-model="dialogForm.securityLevel"
            @change="selectChange"
            clearable>
              <el-option 
              v-for="item in secrecyLevel"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" size="mini" @click="handleCarrierQuery">搜索</el-button>
            <el-button icon="el-icon-refresh" size="mini" @click="resetCarrierQuery">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row :gutter="20">
          <el-table v-loading="loading" :data="carrier.list" ref="userTable" >
            <el-table-column label="载体编号" align="center" prop="number" />
            <el-table-column label="载体名称" align="center" prop="name" />
            <el-table-column label="责任人" align="center" prop="responsiblePerson" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="保密级别" align="center" prop="securityLevelName" />
            <el-table-column label="状态" align="center" prop="statusName" ></el-table-column>
            <el-table-column label="送销人" align="center" prop="userName" >
              <template slot-scope="{row}">
                <el-select
                  filterable
                  placeholder="请选择"
                  v-model="row.destructionBy"
                  :disabled="disabled"
                  clearable>
                  <!-- @change="selectUserChange($event, row)" -->
                    <el-option 
                    v-for="item in seletUser"
                    :key="item.userId"
                    :label="item.copyUserName"
                    :value="item.userId">
                    </el-option>
                  </el-select>
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="carrier.total>0"
            :total="carrier.total"
            :page.sync="carrier.pageNum"
            :limit.sync="carrier.pageSize"
            @pagination="getScopeCarrier"
          />
          <el-form ref="form1" style="margin-top: 55px;" :model="form" :rules="rules" label-width="110px" :inline="true">
            <el-form-item label="是否允许外出" prop="allowInout">
              <el-switch
                :disabled="disabled"
                v-model="form.allowInout"
                active-color="#13ce66"
                :active-value="1"
                :inactive-value="0">
              </el-switch>
            </el-form-item>
            <el-form-item label="外出通道门" v-if="form.allowInout == '1'" prop="doorId">
              <el-select v-model="form.doorId" :disabled="disabled" placeholder="请选择">
                  <el-option
                  v-for="item in outDoorsOption"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                  </el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </el-row>
      </div>
      <div v-else>
        <el-table v-loading="loading" :data="columnList" >
          <el-table-column label="载体编号" align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="stateName" ></el-table-column>
          <el-table-column label="送销人" align="center" prop="inoutToName" ></el-table-column>
        </el-table>
        <pagination
          v-show="viewPage.total>0"
          :total="viewPage.total"
          :page.sync="viewPage.pageNum"
          :limit.sync="viewPage.pageSize"
          />
          <!-- @pagination="getScopeCarrier" -->
      </div>
      <!-- <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-if="!disabled">提 交</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div> -->
    </el-dialog>
  </div>
</template>

<script>
import { postSelectDestructionFlowList, postDestructionFlowReccordList, postDestructionFlowCopyToReccordList } from "@/api/destruction/destruction";
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";
import { mapGetters } from "vuex";
export default {
  name: "DestructionApprove",
  dicts:['destruction_status'],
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
      // 载体出入申请表格数据
      destructionList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      disabled:false,
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        applicant:'',
        destructionNumber:'',
      },
      historyParams: {
        pageNum: 1,
        pageSize: 10,
        applicant:'',
        destructionNumber:'',
      },
      history: {
        list: [],
        total: 0,
      },
      makeCopyParams: {
        pageNum: 1,
        pageSize: 10,
        applicant:'',
        destructionNumber:'',
      },
      makeCopy: {
        list: [],
        total: 0,
      },
      carrierOptions: [],
      levelOption:[],
      secrecyLevel: [],
      seletUser:[],
      dialogForm: {},
      viewPage: {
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
        destructionTitle:'',
        purpose:'',
        destructionDate:'',
        remark:'',
      },
      // 表单校验
      rules: {
        // inoutNumber: [
        //   { required: true, message: "申请单号不能为空", trigger: "blur" }
        // ],
        destructionTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        destructionDate: [
          { required: true, message: "预计销毁时间不能为空", trigger: "blur" }
        ],
        // actualInoutDate: [
        //   { required: true, message: "预计归还时间不能为空", trigger: "blur" }
        // ],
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
    columnList() {
      if (this.form.inoutDetails.length > 0) {
        this.viewPage.total = this.form.inoutDetails.length
        return this.form.inoutDetails.slice((this.viewPage.pageNum - 1) * this.viewPage.pageSize , this.viewPage.pageNum * this.viewPage.pageSize)
      }
    }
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
    // this.carrierOptions = await this.getlistData('carrier_type')
    // this.secrecyLevel = await this.getlistData('secrecy_level')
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
      let res = await postDestructionFlowCopyToReccordList(this.makeCopyParams)
      this.makeCopy.list = res.rows
      this.makeCopy.total = res.total
      this.loading = false
    },
    async getHistoryList() {
      this.loading = true;
      let res = await postDestructionFlowReccordList(this.historyParams)
      this.history.list = res.rows
      this.history.total = res.total
      this.loading = false
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      postSelectDestructionFlowList(this.queryParams).then(response => {
        this.destructionList = response.rows;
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
        destructionTitle:'',
        purpose:'',
        destructionDate:'',
        remark:'',
      };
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
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows
    },
    async getScopeCarrier() {
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm})
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
    },
    async getOutDoors() {
      let res = await getOutDoors()
      this.outDoorsOption = res.rows || []
    },
    selectUserChange(value,row) {
      let inoutToName = this.seletUser.find(e=> e.userId == value).nickName
      this.$set(row,'inoutToName',inoutToName)
    },
    selectChange(value) {
      this.dialogForm.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
    },
    handleCarrierQuery() {
      this.getScopeCarrier()
    },
    resetCarrierQuery() {
      Object.keys(this.dialogForm).forEach(key => {
        this.dialogForm[key] = ''
      })
    },
    handleApprove(row,type) {
      this.$router.push({
        path: '/destructionApprove/approve',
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
