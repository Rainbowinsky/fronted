<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="100px">
      <el-form-item label="申请单号" prop="applyNumber">
        <el-input
          v-model="queryParams.applyNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请标题" prop="applyTitle">
        <el-input
          v-model="queryParams.applyTitle"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="预计分发时间" prop="date">
        <el-date-picker
          v-model="queryParams.date"
          type="daterange"
          range-separator="至"
          value-format="yyyy-MM-dd"
          start-placeholder="开始日期"
          end-placeholder="结束日期">
        </el-date-picker>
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
    <el-row :gutter="10" class="mb8" v-show="!flowApprove">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['carrier:distribute:add']"
        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['carrier:distribute:edit']"
        >修改</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['carrier:distribute:remove']"
        >删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:distribute:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="distributeList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="编号" align="center" prop="code" /> -->
      <el-table-column label="申请单号" align="center" prop="applyNumber" />
      <el-table-column label="申请标题" align="center" prop="applyTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <!-- <el-table-column label="申请类型" align="center" prop="levelName" /> -->
      <el-table-column label="申请人" align="center" prop="applicantName" />
      <el-table-column label="经办人" align="center" prop="operators" />
      <el-table-column label="分发开始时间" align="center" prop="distributeStartDate" />
      <el-table-column label="分发结束时间" align="center" prop="distributeEndDate" />
      <el-table-column label="状态" align="center" prop="stateName" >
        <template slot-scope="{row}">
          <div style="color: #07c854;">{{ row.stateName }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleWithdraw(scope.row)"
            v-if="scope.row.state == 1"
          >撤销</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'onceMore')"
            v-if="scope.row.state == -1 || scope.row.state == -2"
          >再次提交</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:distribute:remove']"
          >删除</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleApprove(scope.row,'page')"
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

    <!-- 添加或修改载体分发申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="80%" :before-close="cancel" append-to-body>
      <el-row :gutter="10">
        <el-form id="printForm" ref="form" class="class_form" :model="form" :rules="rules" label-width="110px" :inline="true">
          <el-form-item label="申请单号" prop="applyNumber" v-if="disabled">
            <el-input v-model="form.applyNumber" disabled placeholder="请输入申请单号" />
          </el-form-item>
<!--          <el-form-item label="申请标题" prop="applyTitle">-->
<!--            <el-input v-model="form.applyTitle" :disabled="disabled" placeholder="请输入任务标题" />-->
<!--          </el-form-item>-->
          <el-form-item label="用途" prop="purpose">
            <el-input v-model="form.purpose" :disabled="disabled" placeholder="请输申请用途" />
          </el-form-item>
          <!-- <el-form-item label="申请类型" prop="level">
            <el-select
            placeholder="请选择申请类型"
            v-model="form.level"
            :disabled="disabled"
            clearable>
              <el-option
              v-for="item in levelOption"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue">
              </el-option>
            </el-select>
          </el-form-item> -->
          <el-form-item label="预计分发时间" prop="date">
            <el-date-picker
              v-model="form.date"
              type="daterange"
              range-separator="至"
              value-format="yyyy-MM-dd"
              start-placeholder="开始日期"
              end-placeholder="结束日期">
            </el-date-picker>
          </el-form-item>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>
      <h2>分发载体</h2>
      <div v-if="!disabled">
        <select-carrier :userField="'distributeTo'" :seletUser="seletUser" ref="seltCarrier"/>
      </div>
      <div v-else>
        <el-table v-loading="loading" :data="columnList" >
          <el-table-column label="载体编号" align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="stateName" ></el-table-column>
          <el-table-column label="分发人(领用人)" align="center" prop="distributeToName" ></el-table-column>
        </el-table>
        <pagination
          v-show="borrowPages.total>0"
          :total="borrowPages.total"
          :page.sync="borrowPages.pageNum"
          :limit.sync="borrowPages.pageSize"
          />
          <!-- @pagination="getScopeCarrier" -->
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-if="!disabled">提 交</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listDistribute, getDistribute, delDistribute, addDistribute, updateDistribute,postDistributeExamineWithdraw } from "@/api/carrier/distribute";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import SelectCarrier from "@/components/SelectCarrier/index.vue";


export default {
  name: "Distribute",
  data() {
    return {
      flowApprove:false, // true 审批页面
      // 遮罩层
      loading: true,
      dataLoading:true,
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
        applyNumber:'',
        applyTitle: '',
        level: '',
        date:[],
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
        date:[],
        remark:'',
        distributeDetailList:[],
      },
      // 表单校验
      rules: {
        applyNumber: [
          { required: true, message: "申请单号不能为空", trigger: "blur" }
        ],
        // applyTitle: [
        //   { required: true, message: "标题不能为空", trigger: "blur" }
        // ],
        // allowInout: [
        //   { required: true, message: "是否允许进出不能为空", trigger: "blur" }
        // ],
        date: [
          { required: true, message: "日期不能为空", trigger: "change" }
        ],
        // doorId: [
        //   { required: true, message: "外出通道门不能为空", trigger: "change" }
        // ],
        purpose: [
          { required: true, message: "用途不能为空", trigger: "blur" }
        ],
        // level: [
        //   { required: true, message: "申请类型不能为空", trigger: "change" }
        // ],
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
      }
    };
  },
  components: {
    SelectCarrier
  },
  computed: {
    columnList() {
      if (this.form.distributeDetailList.length > 0) {
        this.borrowPages.total = this.form.distributeDetailList.length
        return this.form.distributeDetailList.slice((this.borrowPages.pageNum - 1) * this.borrowPages.pageSize , this.borrowPages.pageNum * this.borrowPages.pageSize)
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
    this.statusOption = await this.getlistData('borrow_status')
    // this.levelOption = await this.getlistData('distribute_level')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 99999 })
      this.seletUser = req.rows.map(e=>{
        return {
          ...e,
          copyUserName: `${e.nickName} (${e.userName})`
        }
      })
    },
    /** 查询载体分发申请列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        distributeStartDate: this.queryParams.date.length? this.queryParams.date[0] : '',
        distributeEndDate: this.queryParams.date.length? this.queryParams.date[1] : '',
      }
      listDistribute(params).then(response => {
        this.distributeList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.$refs.seltCarrier.resetCarrierQuery()
      this.$refs.seltCarrier.carrier= {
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
        applyNumber: '',
        applyTitle: '',
        purpose: '',
        level:'',
        remark:'',
        date:[],
        distributeDetailList:[],
      };
      this.carrier = {
        list:[],
        pageNum: 1,
        pageSize: 10,
        total:0
      }
      this.disabled = false;
      this.resetForm("form");
      this.resetForm("dialogForm");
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
    handleCarrierQuery() {
      this.carrier.pageNum = 1
      this.getScopeCarrier()
    },
    resetCarrierQuery(refresh) {
      this.resetForm("dialogForm");
      if(refresh) this.handleCarrierQuery()
    },
    // async getOutDoors() {
    //   let res = await getOutDoors()
    //   this.outDoorsOption = res.rows || []
    // },
    async getScopeCarrier() {
      this.dataLoading = true
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm})
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
      this.dataLoading = false
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.getlistUser();
      // this.getOutDoors();
      this.open = true;
      this.$nextTick(() => {
        this.$refs.seltCarrier.init()
      })
      this.title = "添加分发申请";
    },
    /** 修改按钮操作 */
    async handleUpdate(row,type) {
      this.disabled = type == 'view'
      this.getlistUser();
      // this.getOutDoors();
      const id = row.id || this.ids
      getDistribute(id).then(response => {
        response.data.date = [response.data.distributeStartDate,response.data.distributeEndDate]
        this.form = response.data;
        this.open = true;
        if (type == 'onceMore') {
          delete this.form.id
          this.$nextTick(() => {
            this.$refs.seltCarrier.init()
          })
        }
        this.title = type == 'view'? "查看" : type == 'onceMore'? "添加分发申请" : "修改";
      });
    },
    handleApprove(row,type) {
      this.$router.push({
        path:'/distribute/distributeDateils',
        query:{
          id:row.id,
          viewType:type
        }
      })
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {

          let selectList = this.$refs.seltCarrier.selectList
          let distributeDetailList = selectList.filter(e => e.distributeTo && e.cabinetCellIdsName).map(key => {
              return {
                ...key,
                carrierSn: key.number,
                carrierId: key.id,
                id:'',
              }
            })
          if(selectList.length > 0) {
            for(let i = 0; i < selectList.length; i++) {
              if(!selectList[i].distributeTo) {
                this.$message.warning(selectList[i].number + '载体未选择接收人')
                return
              } else if (!selectList[i].cabinetCellIdsName) {
                this.$message.warning(selectList[i].number + '载体未选择柜格')
                return
              }
            }
            let params = {
            ...this.form,
            distributeDetailList:distributeDetailList.length > 0 ? distributeDetailList : [],
            distributeStartDate:this.form.date.length? this.form.date[0] : '',
            distributeEndDate:this.form.date.length? this.form.date[1] : '',
          }
          // if(params.distributeDetailList.length == 0) return this.$modal.msgError("请选择分发人和柜格")
          addDistribute(params).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.cancel()
            this.getList();
          });
          } else {
            this.$message.warning('请选择载体')
            return
          }
         
        }
      })
    },

    async handleWithdraw(row) {
      this.$modal.confirm('是否确认撤销').then(async ()=> {
        let params = {
          approvalStatus: '-1', //撤回
          businessId: row.id,
          carrierId: row.carrierId,
          instanceId:row.instanceId,
        }
        let res = await postDistributeExamineWithdraw(params)
        if (res.code == 200) {
          this.$message.success('撤销成功')
          this.getList()
        }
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
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delDistribute(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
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
