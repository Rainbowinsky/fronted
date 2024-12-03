<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="destructionNumber">
        <el-input
          v-model="queryParams.destructionNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请标题" prop="destructionTitle">
        <el-input
          v-model="queryParams.destructionTitle"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="销毁方式" prop="level">
        <el-select v-model="queryParams.level" clearable placeholder="请选择销毁方式">
          <el-option
          v-for="item in destructionWay"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="inoutList">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <!-- <el-table-column label="编号" align="center" prop="number" /> -->
      <el-table-column label="申请单号" align="center" prop="destructionNumber" />
      <el-table-column label="申请标题" align="center" prop="destructionTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <!-- <el-table-column label="申请类型" align="center" prop="level" >
        <template slot-scope="{row}">
          <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
      <el-table-column label="预计销毁时间" align="center" prop="destructionDate" width="180"></el-table-column>
      <el-table-column label="状态" align="center" prop="state">
        <template slot-scope="{row}">
          <div style="color: #07c854;">
            {{ row.stateName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['carrier:destructionConfirm:edit']"
          >销毁确认</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'view')"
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

    <!-- 添加或修改载体销毁申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" append-to-body>
      <el-descriptions title="" :column="2" size="medium">
        <el-descriptions-item label="申请单号">{{ form.destructionNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.destructionNumber }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计销毁时间">{{ form.destructionDate }}</el-descriptions-item>
        <el-descriptions-item label="送销人">{{ form.destructionBy }}</el-descriptions-item>
        <el-descriptions-item label="销毁方式">{{ form.levelName }}</el-descriptions-item>
        <el-descriptions-item label="销毁方式" v-if="form.level == '1'">{{ form.doorName }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-upload
        ref="upload"
        :limit="1"
        accept=".png,.jpg,.jpeg"
        :headers="upload.headers"
        :action="upload.url"
        :before-remove="beforeRemove"
        :on-success="handleFileSuccess"
        :on-error="handleOnError"
        :file-list="upload.fileList"
      >
        <el-button size="small" type="primary" :disabled="disabled">上传销毁凭证</el-button>
        <div class="el-upload__tip" slot="tip">
          <span>只能jpg/png文件。</span>
        </div>
      </el-upload>
      <div>
        <div class="dlog_title">
          <h3>销毁载体</h3>
          <el-button type="primary" size="mini" @click="submitForm" v-if="!disabled" :disabled="!carrDestructionDetailList.length">批量确认</el-button>
        </div>
        <el-table v-loading="loading" ref="multipleTable" :data="columnList" @selection-change="handleSelectionChange">
          <el-table-column type="selection" :selectable="selectable" width="50" align="center" />
          <el-table-column label="载体编码"  align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="stateName">
            <template slot-scope="{row}">
              <div style="color: #07c854;">
                {{  row.stateName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width" v-if="!disabled">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                v-if="scope.row.state==0"
                @click="handleUse(scope.row)"
              >销毁</el-button>
              <span v-else style="font-size: 12px;">已销毁</span>
            </template>
          </el-table-column>
        </el-table>
        <!-- <pagination
          v-show="total>0"
          :total="total"
          :page.sync="carrier.pageNum"
          :limit.sync="carrier.pageSize"
          @pagination="getList"
        /> -->
      </div>
      <div slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" @click="submitForm" v-if="!disabled">提 交</el-button> -->
        <el-button @click="cancel" >取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import { listDestruction, getDestruction, addDestruction, delDestruction, } from "@/api/carrier/destruction";
import { postUseDestruction,postEditFileUrl } from "@/api/destruction/destruction";
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";

export default {
  name: "Inout",
  data() {
    return {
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
      inoutList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      disabled:false,
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        level: '',
        destructionNumber: '',
        destructionTitle:'',
      },
      carrierOptions: [],
      levelOption:[],
      secrecyLevel: [],
      seletUser: [],
      carrDestructionDetailList:[],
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
        destructionDate: '',
        destructionDetailList:[],
        remark:'',
      },
      destructionWay:[],
      fileList:[],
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
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        fileList:[],
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken(), },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/common/upload"
      },
    };
  },
  computed: {
    columnList() {
      if (this.form.destructionDetailList.length > 0) {
        this.viewPage.total = this.form.destructionDetailList.length
        return this.form.destructionDetailList.slice((this.viewPage.pageNum - 1) * this.viewPage.pageSize , this.viewPage.pageNum * this.viewPage.pageSize)
      }
    }
  },
  async created() {
    this.destructionWay = await this.getlistData('destruction_way')
    this.getList();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    // this.statusOption = await this.getlistData('borrow_status')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      listDestruction({...this.queryParams,stateName:'4'}).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      if (!this.disabled && this.form.destructionDetailList.some(e=> e.state == '1')) {
        this.getList()
      }
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        destructionTitle:'',
        purpose:'',
        destructionDate: '',
        destructionDetailList:[],
        remark:'',
      };
      this.carrDestructionDetailList = []
      this.fileList = []
      this.upload.fileList = []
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
    selectable(row, index) {
      return row.state == '0'
    },
    // 多选框选中数据
    handleSelectionChange(rows) {
      this.carrDestructionDetailList = rows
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
    /** 修改按钮操作 */
    handleUpdate(row,type) {
      this.disabled = type=='view'
      const id = row.id || this.ids
      getDestruction(id).then(response => {
        this.form = response.data;
        if (response.data.fileUrl) {
          this.fileList = response.data.fileUrl.split(',')
          this.upload.fileList = this.fileList.map(e=>{
            return {
              name: e,
              url:e,
            }
          })
        }
        this.open = true;
        this.title = "销毁确认";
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
    handleUse(row) {
      if(!this.fileList.length) return this.$modal.msgError("请上传销毁凭证")
      this.$modal.confirm('是否确认销毁').then(async () => {
        let res = await postUseDestruction({ carrDestructionDetailList: [row] })
        if (res.code == 200) {
          this.postEditFileUrl()
          this.$modal.msgSuccess("销毁成功");
          getDestruction(this.form.id).then(response => {
            this.form = response.data;
          });
        }
      })
    },
    /** 提交按钮 */
    submitForm() {
      if(!this.fileList.length) return this.$modal.msgError("请上传销毁凭证")
      this.$modal.confirm('是否确认批量销毁').then(async () => {
        let res = await postUseDestruction({carrDestructionDetailList:this.carrDestructionDetailList})
        if (res.code == 200) {
          this.postEditFileUrl()
          this.getList()
          this.cancel()
        }
      }).catch(() => {});
    },
    async postEditFileUrl() {
      let res = await postEditFileUrl({ id: this.form.id, fileUrl: this.fileList.join(',') })
      if (res.code !== 200) {
        this.$modal.msgError(res.msg)
      }
    },
    async getScopeCarrier() {
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm,distributeStatusList:['1','2']})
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
    handleApproveView(row) {
      this.$router.push({
        path: '/inoutApprove/approve',
        query: {
          id: row.id,
        }
      })
    },
    beforeRemove(file, fileList) {
      return this.$confirm(`确定移除 ${file.name}？`).then(() => {
        this.fileList = this.fileList.filter(e => e != file.response.fileName)
      })
      ;
    },
    handleOnError(err, file, fileList) {
    },
    handleFileSuccess(res, file, fileList) {
      if (res.code == 200) {
        this.fileList.push(res.fileName)
      }
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/destruction/export', {
        ...this.queryParams
      }, `inout_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
