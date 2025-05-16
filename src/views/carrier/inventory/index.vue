<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="110px">
      <el-form-item label="盘点任务标题" prop="title">
        <el-input v-model="queryParams.title" placeholder="请输入盘点任务标题" clearable />
      </el-form-item>
      <el-form-item label="盘点编号" prop="inventoryNumber">
        <el-input v-model="queryParams.inventoryNumber" placeholder="请输入盘点编号" clearable />
      </el-form-item>
      <el-form-item label="负责人" prop="inventoryStaffId">
        <el-select filterable placeholder="请选择负责人" v-model="queryParams.inventoryStaffId" clearable>
          <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
            :value="item.userId">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="盘点状态" prop="status">
        <el-select placeholder="请选择盘点状态" v-model="queryParams.status" clearable>
          <el-option v-for="item in inventoryStatus" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="计划结束日期" prop="date">
        <el-date-picker v-model="queryParams.date" type="datetimerange" range-separator="至"
          value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['carrier:inventory:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single"
          @click="handleUpdate('', 'edit')" v-hasPermi="['carrier:inventory:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['carrier:inventory:remove']">删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:inventory:export']"
        >导入</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button type="warning" plain icon="el-icon-download" size="mini" @click="handleExport"
          v-hasPermi="['carrier:inventory:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="inventoryList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="盘点任务标题" align="center" prop="title" />
      <el-table-column label="盘点编号" align="center" prop="inventoryNumber" />
      <el-table-column label="盘点时间" align="center" prop="inventoryDate" width="180">
      
      </el-table-column>
      <el-table-column label="负责人" align="center" prop="inventoryStaff" />
      <!-- <el-table-column label="盘点柜组" align="center" prop="cabinetId" /> -->
      <el-table-column label="计划开始日期" align="center" prop="planStartDate"></el-table-column>
      <!-- <el-table-column label="实际开始日期" align="center" prop="actualStartDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.actualStartDate, '{y}-{m}-{d}') }}</span>
        </template>
</el-table-column> -->
      <el-table-column label="计划结束日期" align="center" prop="planEndDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.planEndDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="statusName">
        <template slot-scope="{row}">
          <div
            :style="{ color: row.status == -1 ? '#ffba00' : row.status == 0 ? '#333333' : row.status == 1 ? '#13ce66' : '#1890ff' }">
            {{ row.statusName }}</div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="实际结束日期" align="center" prop="actualEndDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.actualEndDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="柜格id" align="center" prop="cabinetItemId" />
      <el-table-column label="区域id" align="center" prop="locationId" />
      <el-table-column label="盘点类型，0手动，1自动" align="center" prop="type" /> -->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="handleUpdate(scope.row, 'view')">详情</el-button>
          <el-button size="mini" type="text" @click="handlePint(scope.row)">打印</el-button>
          <!-- <el-button size="mini" type="text" v-if="scope.row.status !== 2" @click="handleUpdate(scope.row, 'edit',)"
            v-hasPermi="['carrier:inventory:edit']">手动盘点</el-button> -->
            <el-button size="mini" type="text" v-if="scope.row.status !== 2" @click="handleUpdate(scope.row, 'edit',)"
           >手动盘点</el-button>
          <el-button size="mini" type="text" @click="handleInventoryCabinet(scope.row)">自动盘点</el-button> 
          <!-- v-hasPermi="['carrier:inventory:edit']" -->
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改盘点任务对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" @close="cancel" append-to-body>
      <!-- <div class="pint-btn">
        <el-button type="primary" v-print="printObj" size="mini">打印</el-button>
      </div> -->
      <el-form id="printForm" ref="form" class="class_form" :model="form" :rules="rules" label-width="110px"
        :inline="true">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="盘点标题" v-if="disabled" prop="title">
              <el-input v-model="form.title" :disabled="disabled" placeholder="请输入盘点任务标题" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="盘点人" prop="inventoryStaffId">
              <el-select filterable placeholder="请选择盘点人" v-model="form.inventoryStaffId" :disabled="disabled"
                @change="inventoryChange" clearable>
                <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
                  :value="item.userId">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="负责人" prop="responsiblePersonId">
              <el-select filterable placeholder="请选择负责人" v-model="form.responsiblePersonId" :disabled="disabled"
                @change="responsibleChange" clearable>
                <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
                  :value="item.userId">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="盘点时间" prop="planStartDate">
              <el-date-picker clearable v-model="form.planStartDate" type="date" value-format="yyyy-MM-dd"
                :disabled="disabled" placeholder="请选择计划开始日期">
              </el-date-picker>
              <el-date-picker clearable v-model="form.planEndDate" type="date" value-format="yyyy-MM-dd"
                style="margin-left: 20px;" :disabled="disabled" placeholder="请选择计划结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="盘点区域" prop="locationIds">
              <el-cascader v-model="form.locationIds" :options="areaOptions" @change="handleAreaChange"
                :disabled="disabled" :props="{
                  checkStrictly: true,
                  label: 'regionName',
                  value: 'id',
                }" clearable></el-cascader>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled"
                placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <h2>盘点载体</h2>
      <div v-if="viewType !== 'edit'">
        <el-row :gutter="20">
          <el-table v-loading="loading" :data="carrierColumn">
            <el-table-column type="index" label="唯一标识" width="85" align="center" />
            <el-table-column label="载体名称" align="center" prop="name" v-if="!disabled" />
            <el-table-column label="载体名称" align="center" prop="carrierName" v-else />
            <!-- <el-table-column label="frid" align="center" prop="rfid" /> -->
            <el-table-column label="载体编号" align="center" prop="carrierNumber" />
            <el-table-column label="责任人" align="center" prop="responsiblePerson" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="保密级别" align="center" prop="securityLevelName" />
            <el-table-column label="状态" align="center" prop="statusName">
              <template slot-scope="{row}">
                <div v-if="viewType == 'edit'">
                  <el-select v-model="row.status" @change="changeStatus(row)">
                    <el-option v-for="item in inventoryStatus" :key="item.dictValue" :label="item.dictLabel"
                      :value="item.dictValue">
                    </el-option>
                  </el-select>
                </div>
                <div v-else>
                  {{ row.statusName }}
                </div>
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="carrier.total > 0" :total="carrier.total" :page.sync="carrier.pageNum"
            :limit.sync="carrier.pageSize" @pagination="pagination" />
        </el-row>
      </div>
      <div v-else>
        <el-button type="primary" size="mini" @click="getStartPhobe">开始盘点</el-button>
        <el-button type="primary" size="mini" @click="getEndPhobe">结束盘点</el-button>
        <el-table v-loading="loading" :data="inventoryDetailList">
          <el-table-column label="唯一标识" type="index" width="85" align="center" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="载体编号" align="center" prop="carrierNumber" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="statusName">
            <template slot-scope="{row}">
              <div :style="{ color: row.status == '0' ? 'red' : '' }">{{ row.statusName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center">
            <template slot-scope="{row}">
              <el-button v-if="row.status !== -4" type="text" size="mini" @click="yichang(row, 1)">处理</el-button>
              <div v-else>
                <el-button type="text" size="mini" @click="yichang(row, 2)">放错位置</el-button>
                <el-button type="text" size="mini" @click="yichang(row, 3)">位置调整</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <!-- <pagination
          v-show="carrier.total>0"
          :total="carrier.total"
          :page.sync="carrier.pageNum"
          :limit.sync="carrier.pageSize"
          @pagination="pagination"
        /> -->
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-if="viewType !== 'view'">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 异常报备弹窗 -->
    <el-dialog :close-on-click-modal="false" title="异常处理" :visible.sync="open2" width="500px" append-to-body>
      <el-form ref="form2" :model="form2" label-width="80px">
        <el-form-item label="状态" prop="locationIds" v-if="open2Type == 1">
          <el-select v-model="form2.status" @change="changeCarrierStatus">
            <el-option v-for="item in inventoryStatus" :key="item.dictValue" :label="item.dictLabel"
              :value="parseInt(item.dictValue)">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="异常说明" prop="directions">
          <el-input v-model="form2.directions" placeholder="请输入异常说明"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm2">确 定</el-button>
        <el-button @click="open2 = false">取 消</el-button>
      </div>
    </el-dialog>
    <pint-inventory ref="pintView"></pint-inventory>
  </div>
</template>

<script>
import { listData } from "@/api/system/dict/data";
import { listInventory, getInventory, delInventory, addInventory, updateInventory, getStartInventoryCabinet, getSelectResultPrint, getStartInventory, postStopInventory } from "@/api/carrier/inventory";
import { listInventoryDetail, updateInventoryDetail, postlocalhostAdjust } from "@/api/carrier/InventoryDetail";
import { getSelectAreaCarrCabinetList } from "@/api/carrier/CarrierInfo";
import { listUser, deptTreeSelect } from "@/api/system/user";
import { listLocation } from "@/api/carrier/location";
import { getParentsById } from "@/utils/ruoyi.js";
import pintInventory from "./pintInventory.vue";
export default {
  name: "Inventory",
  data() {
    return {
      activeName: '1',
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
      // 盘点任务表格数据
      inventoryList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      startPhoneAInvat: null,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        title: '',
        inventoryStaffId: '',
        status: '',
        date: [],
      },
      printObj: {
        id: 'printForm',
        popTitle: '盘点任务',
      },
      deptName: '',
      defaultProps: {
        children: "children",
        label: "label"
      },
      disabled: false,
      deptOptions: [],
      userParams: {},
      carrierOptions: [],
      // 表单参数
      form: {
        title: '',
        inventoryStaffId: '',
        inventoryStaff: '',
        planStartDate: '',
        locationIds: [],
        responsiblePersonId: '',
        responsiblePerson: '',
        planEndDate: '',
        remark: '',
      },
      inventoryDetailList: [],
      seletUser: [],
      areaOptions: [],
      inventoryStatus: [],
      carrierStatus: [
        { label: '损坏', value: '-2' },
        { label: '缺失', value: '-1' }
      ],
      viewType: "",
      carrierForm: {
        number: '',
        type: '',
      },
      carrier: {
        regionCode: "", //区域编码\
        parentId: '',
        pageNum: 1,
        pageSize: 10,
        total: 0,
        list: []
      },
      Pintform: {},
      open2: false,
      open2Type: null,
      form2: {},
      // 表单校验
      rules: {
        // title: [
        //   { required: true, message: "载体标题不能为空", trigger: "blur" }
        // ],
        inventoryStaffId: [
          { required: true, message: "盘点人不能为空", trigger: "blur" }
        ],
        locationIds: [
          { required: true, message: "区域不能为空", trigger: "change" }
        ],
        responsiblePersonId: [
          { required: true, message: "负责人不能为空", trigger: "blur" }
        ],
        // planStartDate: [
        //   { required: true, message: "计划开始时间不能为空", trigger: "blur" }
        // ],
        // planEndDate: [
        //   { required: true, message: "计划结束时间不能为空", trigger: "change" }
        // ],
      }
    };
  },
  components: {
    pintInventory,
  },
  watch: {
    // 根据名称筛选部门树
    deptName(val) {
      this.$refs.tree.filter(val);
    }
  },
  computed: {
    carrierColumn() {
      if (this.carrier.list.length > 0) {
        this.carrier.total = this.carrier.list.length
        return this.carrier.list.slice((this.carrier.pageNum - 1) * this.carrier.pageSize, this.carrier.pageNum * this.carrier.pageSize)
      }
    }
  },
  async created() {
    this.getList();
    this.getDictData();
    this.getlistUser();
  },
  methods: {
    yichang(row, type) {
      this.open2Type = type
      this.form2 = JSON.parse(JSON.stringify(row))
      this.open2 = true
    },
    async submitForm2() {
      if (this.open2Type !== 3) {
        let res = await updateInventoryDetail(this.form2)
        if (res.code == 200) {
          this.$message.success('已处理')
          this.getlistInventoryDetail()
          this.open2 = false
        }
      } else {
        let res = await postlocalhostAdjust(this.form2)
        if (res.code == 200) {
          this.$message.success('已处理')
          this.getlistInventoryDetail()
          this.open2 = false
        }
      }

    },
    changeCarrierStatus(value) {
      this.form2.statusName = this.inventoryStatus.find(e => e.dictValue == value).dictLabel
    },
    async getStartPhobe() {
      let res = await getStartInventory(this.form.id)
      if (res.code == 200) {
        this.$message({
          message: '开始盘点成功',
          type: 'success'
        })
        this.startPhoneAInvat = setInterval(() => {
          this.getlistInventoryDetail();
        }, 2000)
      }
    },
    async getlistInventoryDetail() {
      let res = await listInventoryDetail({ inventoryId: this.form.id })
      if (res.code == 200) {
        this.inventoryDetailList = res.rows
      }
    },
    async getEndPhobe() {
      let res = await postStopInventory()
      if (res.code == 200) {
        this.$message({
          message: '结束盘点',
          type: 'success'
        })
        clearInterval(this.startPhoneAInvat)
        this.startPhoneAInvat = null
        this.getlistInventoryDetail();
      }
    },

    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows
    },
    pagination(e) {
    },
    // 获取类型
    async getDictData(type) {
      // let res = await listData({ dictType: 'secrecy_level' })
      // this.secrecyLevel = res.rows || []
      let res = await listData({ dictType: 'inventory_status' })
      this.inventoryStatus = res.rows || []
      let req = await listData({ dictType: 'carrier_type' })
      this.carrierOptions = req.rows || []
    },
    /** 查询盘点任务列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        startTime: this.queryParams.date.length ? this.queryParams.date[0] : '',
        endTime: this.queryParams.date.length ? this.queryParams.date[1] : '',
      }
      listInventory(params).then(response => {
        this.inventoryList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.disabled = false
      this.open = false;
      if (this.startPhoneAInvat) {
        this.clearInterval(this.startPhoneAInvat)
        this.startPhoneAInvat = null;
        this.getEndPhobe();
      }
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        title: '',
        inventoryStaff: '',
        inventoryStaffId: '',
        planStartDate: '',
        locationIds: [],
        responsiblePersonId: '',
        responsiblePerson: '',
        planEndDate: '',
        remark: '',
      };
      this.carrier.list = []
      this.viewType = null
      this.disabled = false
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
    async getSelectAreaCarrCabinetList() {
      let { regionCode, parentId } = this.carrier
      let res = await getSelectAreaCarrCabinetList({ regionCode, parentId, pageNum: 1, pageSize: 999 })
      if (res.code == 200) {
        this.carrier.list = res.rows
      }
    },
    /** 新增按钮操作 */
    async handleAdd() {
      console.log(this.$store)
      this.reset();
      this.open = true;
      this.form.inventoryStaffId = this.$store.getters.userId
      this.form.responsiblePersonId = this.$store.getters.userId
      this.form.planStartDate = this.dateFormat(new Date());
      this.form.planEndDate = this.dateFormat(new Date());
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == this.$store.getters.userId).nickName
      this.form.inventoryStaff = this.seletUser.find(e => e.userId == this.$store.getters.userId).nickName
      this.getDeptTree();
      this.getlistLocation();
      this.title = "添加盘点任务";
    },
    inventoryChange(value) {
      this.form.inventoryStaff = this.seletUser.find(e => e.userId == value).nickName
    },
    responsibleChange(value) {
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == value).nickName
    },
    /** 修改按钮操作 */
    async handleUpdate(row, type) {
      this.disabled = true
      this.viewType = type
      const id = row.id || this.ids
      this.getDeptTree();
      await this.getlistLocation();
      getInventory(id).then(response => {
        this.title = type == 'view' ? '查看盘点任务' : type == 'edit' ? '手动盘点' : '自动盘点';
        if (response.data.inventoryDetailList) {
          response.data.inventoryDetailList = response.data.inventoryDetailList.map(e => {
            e.status = String(e.status)
            return e
          })
        }
        this.form = response.data;
        if (type == 'edit') this.getlistInventoryDetail()
        this.open = true;
        let locationId = this.form.locationId.replace(/\s/g,'');
        this.form.locationIds = getParentsById(this.areaOptions, locationId, 'id')
        this.carrierCode = this.form.locationId
        // this.getSelectAreaCarrCabinetList();
        this.carrier.list = response.data.inventoryDetailList || []
      });
    },
    handleInventoryCabinet(row) {
      this.$confirm(`是否确认自动盘点${row.title}任务?`, "提示", {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        await getStartInventoryCabinet(row.id).then(res => {
          if(res.code === 200) {
            this.$message({
                message: '自动盘点成功',
                type: 'success'
            })
            this.getList();
          }
        })
      }).catch((e) => {
        console.log(e);
      });

    },
    async getlistLocation() {
      let res = await listLocation()
      this.areaOptions = this.handleTree(res.rows);
    },

    handleAreaChange(value) {
      this.carrier.parentId = ''
      this.carrier.regionCode = ''

      if (value.length == 1) {
        this.carrier.parentId = this.areaOptions.find(e => e.id == value[0]).id
      } else {
        this.carrier.regionCode = this.findRegionCodeById(this.areaOptions,value[value.length-1])
      }
      this.getSelectAreaCarrCabinetList()
    },
    // 打印
    handlePint(row) {
      getSelectResultPrint(row.id).then(res => {

        this.Pintform = res.data;
        let locationName = res.data.title.split('-')[1].split(' ')[0]
        if(locationName) {
          this.Pintform.locationName = locationName
        }
        this.$refs.pintView.dialogOpen(this.Pintform)
      });
    },
    /** 查询部门下拉树结构 */
    getDeptTree() {
      deptTreeSelect().then(response => {
        this.deptOptions = response.data;
      });
    },
    // 筛选节点
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    // 节点单击事件
    handleNodeClick(data) {
      this.userParams.deptId = data.id;
      this.deptQuery();
    },
    changeStatus(item) {
      let statusName = this.inventoryStatus.find(e => e.dictValue == item.status).dictLabel
      this.$set(item, 'statusName', statusName)
    },

    dateFormat(dateStr) {
      // 获取年、月和日
      const year = dateStr.getFullYear();
      const month = String(dateStr.getMonth() + 1).padStart(2, '0'); // 月份从0开始，所以需要加1
      const day = String(dateStr.getDate()).padStart(2, '0');
      // 拼接成 yyyy-MM-dd 格式的字符串
      return `${year}-${month}-${day}`;
    },
    /** 提交按钮 */
    submitForm() {

      this.$refs["form"].validate(valid => {
        
        if (valid) {
          if (this.form.id != null) {
            let params = {
              ...this.form,
              inventoryDetailList: this.carrier.list
            }
            updateInventory(params).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.cancel();
              this.getList();
            });
          } else {
            
            let date = new Date();

            let title = '盘点-';
            if (this.form.locationIds) {
                let area = this.findPathNameByRegionCode(this.areaOptions,this.form.locationIds[this.form.locationIds.length - 1])
                if (area) {
                  title += area + " "
                  this.form.locationName = area 
                }
            }


            title += (date.getMonth() <= 8 ? '0' + (date.getMonth() + 1) : (date.getMonth() + 1)) + date.getDate()
            this.form.title = title;
            let params = {
              ...this.form,
              inventoryDetailList: this.carrier.list.map(e => {
                return {
                  ...e,
                  carrierCode: e.id,
                  id: '',
                }
              }),
              locationId: this.form.locationIds[this.form.locationIds.length - 1]
            }
            delete params.locationIds
            addInventory(params).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    findPathNameByRegionCode(data, regionCode) {
      for (let i = 0; i < data.length; i++) {
        let item = data[i];
        if (item.id === regionCode) {
          return item.pathName;
        }
        if (item.children && item.children.length > 0) {
          let result = this.findPathNameByRegionCode(item.children, regionCode);
          if (result) {
            return result;
          }
        }
      }
      return null;
    },

    findRegionCodeById(data, id) {
      for (let i = 0; i < data.length; i++) {
        let item = data[i];
        if (item.id === id) {
          return item.regionCode;
        }
        if (item.children && item.children.length > 0) {
          let result = this.findRegionCodeById(item.children, id);
          if (result) {
            return result;
          }
        }
      }
      return null;
    },



    /** 搜索按钮操作 */
    carrierQuery() {
      this.carrier.pageNum = 1;
      this.getlistCarrierInfo()
    },
    carrierReset() {
      Object.keys(this.carrierForm).forEach(key => {
        this.carrierForm[key] = "";
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除盘点任务').then(function () {
        return delInventory(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/inventory/export', {
        ...this.queryParams, inventoryIds: this.ids
      }, `盘点任务_${new Date().getTime()}.xlsx`)
    }
  },
  destroyed() {
    if (this.startPhoneAInvat) {
      clearInterval(this.startPhoneAInvat)
      this.startPhoneAInvat = null
    }
  }
};
</script>
<style lang="scss" scoped>
.pint-btn {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>
