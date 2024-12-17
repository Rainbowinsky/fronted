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

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['carrier:destruction:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['carrier:destruction:remove']"
        >删除</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="inoutList">
      <el-table-column type="selection" width="55" align="center" />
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
      <el-table-column label="状态" align="center" prop="stateName">
        <template slot-scope="{row}">
          <div style="color: #07c854;">
            {{ row.stateName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <!-- <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['carrier:borrow:edit']"
          >修改</el-button> -->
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
            v-hasPermi="['carrier:destruction:remove']"
          >删除</el-button>
          <el-button
            size="mini"
            type="text"
            @click="handleApprove(scope.row)"
            >详情</el-button>
            <!-- v-hasPermi="['approves:destructionApprove:details']" -->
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

    <!-- 添加或修改载体销毁申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" :before-close="cancel" append-to-body>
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
            :picker-options="pickerStartDate"
            placeholder="请选择">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="送销人" prop="destructionById">
          <el-select
          placeholder="请选择送销人"
          v-model="form.destructionById"
          :disabled="disabled"
          @change="changeDestructionBy"
          clearable>
            <el-option 
            v-for="item in seletUser"
            :key="item.userId"
            :label="item.copyUserName"
            :value="item.userId">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="销毁方式" prop="level">
          <el-select v-model="form.level" :disabled="disabled" placeholder="请选择销毁方式">
              <el-option
              v-for="item in destructionWay"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
              >
              </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="外出通道门" v-if="form.level == '1'" prop="doorId">
          <el-select v-model="form.doorId" :disabled="disabled" placeholder="请选择">
              <el-option
              v-for="item in outDoorsOption"
              :key="item.id"
              :label="item.name"
              :value="item.id">
              </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <h2>销毁载体</h2>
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
          <el-table v-loading="dataLloading" :data="carrier.list" row-key="id" ref="carrierTable"  @selection-change="selectionChange">
            <el-table-column :reserve-selection="true" type="selection" width="50" align="center" />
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
        <el-table v-loading="loading" :data="columnList" >
          <el-table-column label="载体编号" align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="stateName" ></el-table-column>
          <el-table-column label="送销人" align="center" prop="destructionBy" ></el-table-column>
        </el-table>
        <pagination
          v-show="viewPage.total>0"
          :total="viewPage.total"
          :page.sync="viewPage.pageNum"
          :limit.sync="viewPage.pageSize"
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
import { listDestruction,getDestruction,addDestruction,delDestruction, postDestructionExamineWithdraw} from "@/api/carrier/destruction";
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";

export default {
  name: "Destruction",
  data() {
    return {
      // 遮罩层
      loading: true,
      dataLloading:true,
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
      pickerStartDate: {
        disabledDate(time) {
          return time.getTime() < new Date().getTime() - 86400000;
        }
      },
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
      destructionWay:[],
      seletUser:[],
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel:'',
      },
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
        level: '',
        doorId:'',
        allowInout:0,
        destructionById: '',
        destructionBy: '',
        destructionDetailList:[],
        remark:'',
      },
      destructionDetailList:[],
      // 表单校验
      rules: {
        // destructionNumber: [
        //   { required: true, message: "申请单号不能为空", trigger: "blur" }
        // ],
        destructionTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        destructionDate: [
          { required: true, message: "预计销毁时间不能为空", trigger: "change" }
        ],
        level: [
          { required: true, message: "销毁方式不能为空", trigger: "change" }
        ],
        doorId: [
          { required: true, message: "外出通道门不能为空", trigger: "change" }
        ],
        destructionById: [
          { required: true, message: "送销人不能为空", trigger: "change" }
        ],
        purpose: [
          { required: true, message: "用途不能为空", trigger: "blur" }
        ],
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
  // activated() {
  //   let params = this.$route.params;
  //   if (params.details) {
  //     this.handleUpdate(params,'view')
  //   }
  // },
  async created() {
    this.getList();
    this.getlistUser();
    this.getOutDoors();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.destructionWay = await this.getlistData('destruction_way')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      listDestruction(this.queryParams).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      if (!this.disabled) {
        this.resetCarrierQuery();
        this.$refs.carrierTable.clearSelection()
      } 
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        destructionTitle:'',
        purpose:'',
        destructionDate: '',
        destructionBy: '',
        destructionById:'',
        level: '',
        doorId:'',
        allowInout: 0,
        destructionDetailList: [],
        remark:'',
      };
      this.carrier = {
        list:[],
        pageNum: 1,
        pageSize: 10,
        total:0
      }
      this.destructionDetailList = []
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
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    changeDestructionBy(value) {
      let item = this.seletUser.find(e => e.userId == value)
      if (item) {
        this.form.destructionBy = item.nickName
      }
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
    selectionChange(row) {
      this.destructionDetailList = row
      console.log(this.destructionDetailList,'勾选')
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.getScopeCarrier();
      this.open = true;
      this.title = "添加销毁申请";
    },
    /** 修改按钮操作 */
    async handleUpdate(row,type) {
      this.disabled = type == 'view'
      await this.getScopeCarrier();
      const id = row.id || this.ids
      getDestruction(id).then(response => {
        this.form = response.data;
        if(type == 'onceMore') delete this.form.id
        this.title = type == 'view' ? "查看销毁申请" : "添加销毁申请";
        this.open = true;
        // this.$nextTick(() => {
        //   if (this.form.destructionDetailList.length) {
        //     this.carrier.list.forEach(item => {
        //       let idx = this.form.destructionDetailList.findIndex(e => e.carrierId == item.id)
        //       if (idx > -1) {
        //         this.$refs.carrierTable.toggleRowSelection(item, true)
        //       }
        //     })
        //   }
        // })
      });
    },
    handleApprove(row) {
      this.$router.push({
        path: '/destruction/destructionDateils',
        query: {
          id: row.id,
        }
      })
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          if(!this.destructionDetailList.length) return this.$message.error('请选择销毁载体')
          let params = {
            ...this.form,
            allowInout: this.form.doorId? 1 : 0,
          }
          params.destructionDetailList = this.destructionDetailList.map(e=>{
            return {
              carrierId: e.id,
              carrierSn: e.number,
              carrierName: e.name,
            }
          })
          addDestruction(params).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.cancel();
            this.getList();
          });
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
        let res = await postDestructionExamineWithdraw(params)
        if (res.code == 200) {
          this.$message.success('撤销成功')
          this.getList()
        }
      })
    },
    async getScopeCarrier() {
      this.dataLloading = true
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm})
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
      this.dataLloading = false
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
      this.carrier.pageNum = 1
      this.getScopeCarrier()
    },
    resetCarrierQuery(refresh) {
      this.resetForm("dialogForm");
      if(refresh) this.handleCarrierQuery()
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delDestruction(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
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
