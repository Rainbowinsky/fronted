<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="68px">
      <el-form-item label="申请单号" prop="borrowNumber">
        <el-input
          v-model="queryParams.borrowNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请类型" prop="level">
        <el-select
        filterable
        placeholder="请选择申请类型"
        v-model="queryParams.level"
        clearable>
          <el-option
          v-for="item in collectionOptions"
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

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['collection:collectionapply:add']"
        >收缴申请</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['carrier:borrow:edit']"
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
          v-hasPermi="['collection:collectionapply:remove']"
        >删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:borrow:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="captureList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="编号" align="center" prop="number" /> -->
      <el-table-column label="申请单号" align="center" prop="applyNumber" />
      <el-table-column label="申请标题" align="center" prop="applyTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <el-table-column label="申请类型" align="center" prop="level" >
        <template slot-scope="{row}">
          <div>{{ collectionOptions.find(item => item.dictValue == row.level).dictLabel }}</div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
      <el-table-column label="预计收缴日期" align="center" prop="captureDate" width="180">
      </el-table-column>
      <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
      <el-table-column label="状态" align="center" prop="stateName">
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
            v-hasPermi="['collection:collectionapply:remove']"
          >删除</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleApprove(scope.row)"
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

    <!-- 添加或修改借阅申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" :before-close="cancel" append-to-body>
      <el-row :gutter="10">
        <el-form id="printForm" ref="form" class="class_form" :model="form" :rules="rules" label-width="110px" :inline="true">
          <!-- <el-form-item label="申请单号" prop="applyNumber">
            <el-input v-model="form.applyNumber" :disabled="disabled" placeholder="请输入申请单号" />
          </el-form-item> -->
          <el-form-item label="申请标题" prop="applyTitle">
            <el-input v-model="form.applyTitle" :disabled="disabled" placeholder="请输入任务标题" />
          </el-form-item>
          <el-form-item label="用途" prop="purpose">
            <el-input v-model="form.purpose" :disabled="disabled" placeholder="请输申请用途" />
          </el-form-item>
          <el-form-item label="申请类型" prop="level">
            <el-select
            filterable
            placeholder="请选择申请类型"
            v-model="form.level"
            :disabled="disabled"
            clearable>
            <el-option
            v-for="item in collectionOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
            </el-option>
          </el-select>
          </el-form-item>
          <el-form-item label="预计收缴日期" prop="captureDate">
            <el-date-picker clearable
              v-model="form.captureDate"
              type="date"
              value-format="yyyy-MM-dd"
              :disabled="disabled"
              :picker-options="pickerStartDate"
              placeholder="请选择">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="容器类型" prop="containerType">
            <el-select
            placeholder="请选择容器类型"
            v-model="form.containerType"
            :disabled="disabled"
            clearable>
              <el-option
              v-for="item in containerOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="收缴容器" prop="containerId">
            <el-select
            filterable
            placeholder="请选择收缴容器"
            v-model="form.containerId"
            :disabled="disabled"
            clearable>
              <el-option
              v-for="item in collectionList.filter(item => item.containerType == form.containerType)"
              :key="item.identifierCode"
              :label="item.identifierCode"
              :value="item.identifierCode">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="外出通道门" prop="doorId">
            <el-select v-model="form.doorId" :disabled="disabled" placeholder="请选择">
                <el-option
                v-for="item in outDoorsOption"
                :key="item.id"
                :label="item.name"
                :value="item.id">
                </el-option>
            </el-select>
          </el-form-item>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>
      <h2>收缴载体</h2>
      <div v-if="!disabled">
        <el-form class="class_form" :model="dialogForm" ref="dialogForm" size="small" :inline="true" label-width="68px">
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
            <el-button icon="el-icon-refresh" size="mini" @click="resetCarrierQuery(true)">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row :gutter="20">
          <el-table v-loading="dataLoading" :data="carrier.list" ref="carrierTable" @selection-change="selectionChange" row-key="id">
            <el-table-column :reserve-selection="true" type="selection" width="55" align="center" />
            <el-table-column label="载体编号" align="center" prop="number" />
            <el-table-column label="载体名称" align="center" prop="name" />
            <el-table-column label="责任人" align="center" prop="responsiblePerson" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="保密级别" align="center" prop="securityLevelName" />
            <el-table-column label="状态" align="center" prop="statusName" ></el-table-column>
          </el-table>
          <pagination
            v-show="carrier.total>0"
            :total="carrier.total"
            :page.sync="carrier.pageNum"
            :limit.sync="carrier.pageSize"
            @pagination="getScopeCarrier"
          />
        </el-row>
      </div>
      <div v-else>
        <el-table v-loading="loading" :data="borrowColumn" >
          <el-table-column label="载体编号" align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="state">
          <template slot-scope="{row}">
            <div style="color: #07c854;" v-if="carrierStatusOption.length">
              {{ carrierStatusOption.find(e=>e.dictValue==row.state).dictLabel }}
            </div>
          </template>
        </el-table-column>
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
// import { listBorrow, getBorrow, delBorrow, addBorrow, postBorrowSave,getExamineRevoke } from "@/api/carrier/borrow";
import { postAddCapture, getCaptureList, deleteCapture, postCaptureExamineWithdraw,carrierlist } from "@/api/capture";
import { getcaptureInfo } from "@/api/capture/index";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";
import { listData } from "@/api/system/dict/data";

export default {
  name: "Borrow",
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
      // 借阅申请表格数据
      captureList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      bizCodeOption: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        state: '',
        borrowNumber: '',
        level:'',
      },
      // 表单参数
      form: {
        applyNumber: '',
        applyTitle: '',
        containerId: '',
        purpose:'',
        captureDate: '',
        doorId:'',
        remark: '',
        carrCaptureDetailList:[],
      },
      carrCaptureDetailList:[],
      // 表单校验
      rules: {
        applyNumber: [
          { required: true, message: "申请单号不能为空", trigger: "blur" }
        ],
        applyTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        captureDate: [
          { required: true, message: "日期不能为空", trigger: "blur" }
        ],
        doorId: [
          { required: true, message: "外出通道门不能为空", trigger: "change" }
        ],
        containerType: [
          { required: true, message: "请选择容器类型", trigger: "change" }
        ],
        containerId: [
          { required: true, message: "请选择收缴容器", trigger: "change" }
        ],
        purpose: [
          { required: true, message: "用途不能为空", trigger: "blur" }
        ],
        level: [
          { required: true, message: "收缴类型不能为空", trigger: "change" }
        ]
      },
      pickerStartDate: {
        disabledDate(time) {
          return time.getTime() < new Date().getTime() - 86400000;
        }
      },
      draft:null,
      seletUser: [],
      secrecyLevel:[],
      carrierOptions: [],
      carrierStatusOption:[],
      outDoorsOption: [],
      collectionOptions: [],
      collectionList:[],
      containerOptions: [
        { label: '收缴箱', value: "box" },
        { label: '收缴袋', value: "bag" },
      ],
      disabled: false,
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel:'',
      },
      carrier: {
        list: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
      },
      borrowPages: {
        pageNum: 1,
        pageSize: 10,
        total:0,
      }
    };
  },
  computed: {
    borrowColumn() {
      if (this.form.carrCaptureDetailList.length > 0) {
        this.borrowPages.total = this.form.carrCaptureDetailList.length
        return this.form.carrCaptureDetailList.slice((this.borrowPages.pageNum - 1) * this.borrowPages.pageSize , this.borrowPages.pageNum * this.borrowPages.pageSize)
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
    this.collectionOptions = await this.getlistData('collection_type')
    this.getList();
    // this.bizCodeOption = await this.getlistData('biz_code')
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.carrierStatusOption = await this.getlistData('borrow_carrier_status')
  },
  methods: {
    // selectable(row, index) {
    //   return row.status == 1
    // },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询借阅申请列表 */
    getList() {
      this.loading = true;
      getCaptureList(this.queryParams).then(response => {
        this.captureList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    resetCarrierQuery(refresh) {
      this.resetForm("dialogForm");
      if(refresh) this.handleCarrierQuery()
    },
    // 取消按钮
    cancel() {
      if (!this.disabled) {
        this.resetCarrierQuery()
        this.$refs.carrierTable.clearSelection()
      } 
      this.draft = null;
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        borrowNumber:'',
        borrowTitle:'',
        // applicant: '',
        applicantName:'',
        allowInout: 0,
        borrowDate: '',
        purpose:'',
        returnDate: '',
        doorId: '',
        level:'',
        carrCaptureDetailList:[],
      };
      this.carrCaptureDetailList = []
      this.carrier = {
        total: 0,
        list: [],
        pageNum: 1,
        pageSize: 10,
      }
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
    selectionChange(rows) {
      this.carrCaptureDetailList = rows
    },
    async getOutDoors() {
      let res = await getOutDoors()
      this.outDoorsOption = res.rows || []
    },
    async carrierlist() {
      let res = await carrierlist({ pageNum: 1, pageSize: 99999})
      if (res.code == 200) {
        this.collectionList = res.rows || []
      }
    },
    /** 新增按钮操作 */
    handleAdd() {
      // this.getlistUser();
      // this.listCarrierInfo();
      this.getOutDoors();
      this.getScopeCarrier();
      this.carrierlist();
      this.reset();
      this.open = true;
      this.title = "添加借阅申请";
    },
    /** 修改按钮操作 */
    async handleUpdate(row, type) {
      this.disabled = type == 'view'
      this.draft = row.state
      await this.carrierlist();
      this.getOutDoors();
      if (type !== 'view') {
        await this.getScopeCarrier();
      }
      const id = row.id
      getcaptureInfo(id).then(response => {
        this.form = response.data;
        // if (type !== 'view') {
        //   this.$nextTick(() => {
        //     this.settoggleRowSelection()
        //   })
        // }
        if (type == 'onceMore') {
          delete this.form.id
          this.form.carrCaptureDetailList = []
        }
        this.open = true;
        this.title = type == 'view' ? "查看收缴申请" : type == 'onceMore'? '添加收缴申请' : "修改收缴申请";
      });
    },
    handleApprove(row) {
      this.$router.push({
        name: 'CollectionapplyDateils',
        query: {
          id: row.id,
        }
      })
    },
    handleWithdraw(row) {
      this.$modal.confirm('是否确认撤销').then(async ()=> {
        let params = {
          approvalStatus: '-1', //撤回
          businessId: row.id,
          carrierId: row.carrierId,
          instanceId:row.instanceId,
        }
        let res = await postCaptureExamineWithdraw(params)
        if (res.code == 200) {
          this.$message.success('撤销成功')
          this.getList()
        }
      })
    },
    async getlistUser() {
      let req = await listUser()
      this.seletUser = req.rows.map(e=>{
        return {
          ...e,
          copyUserName: `${e.nickName} (${e.userName})`
        }
      })
    },
    handleCarrierQuery() {
      this.carrier.pageNum = 1;
      this.getScopeCarrier()
    },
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
    applicantChange(value) {
      this.form.applicantName = this.seletUser.find(e=> e.userId == value).userName
    },
    selectChange(value) {
      this.dialogForm.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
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
      this.$refs.form.validate(valid => {
        if (valid) {
          if(this.carrCaptureDetailList.length == 0) return this.$modal.msgError("请选择收缴载体")
          let params = {
            ...this.form,
            carrCaptureDetailList: this.carrCaptureDetailList.map(item => {
              return {
                ...item,
                carrierSn: item.number,
                carrierId: item.id,
                carrierName: item.name,
                id:'',
              }
            }),
            allowInout: 1
          }
          postAddCapture(params).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.cancel();
            this.getList();
          });
        }
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return deleteCapture(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/borrow/export', {
        ...this.queryParams
      }, `borrow_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
