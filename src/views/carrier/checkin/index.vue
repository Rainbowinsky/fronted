<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="100px">
      <el-form-item label="载体名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入载体名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="载体编号" prop="number">
        <el-input
          v-model="queryParams.number"
          placeholder="请输入载体编号信息"
          clearable
        />
      </el-form-item>
      <el-form-item label="载体类型" prop="type">
        <el-select
        placeholder="请选择载体类型"
        v-model="queryParams.type"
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
        v-model="queryParams.securityLevel"
        clearable>
          <el-option 
          v-for="item in secrecyLevel"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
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
      <el-form-item label="创建时间" prop="date">
        <el-date-picker
          v-model="queryParams.date"
          type="datetimerange"
          range-separator="至"
          value-format="yyyy-MM-dd HH:mm:ss"
          start-placeholder="开始日期"
          end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item style="margin-left: 12px;">
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:checkin:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->
    <el-table v-loading="loading" :data="checkinList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column type="index" label="序号" width="50" align="center" />
      <el-table-column label="载体名称" align="center" prop="name" />
      <el-table-column label="载体编号" align="center" prop="number" />
      <el-table-column label="申请人" align="center" prop="applicantName" />
      <!-- <el-table-column label="审批人" align="center" prop="responsiblePerson" /> -->
      <el-table-column label="载体类型" align="center" prop="typeName" />
      <el-table-column label="密级" align="center" prop="securityLevelName" />
      <el-table-column label="状态" align="center" prop="processFlag">
        <template slot-scope="{row}">
          <div> {{ row.applyStatus==0? '审批中' : '审批完成' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'view')"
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

    <el-dialog :title="title" :visible.sync="open" width="60%" @close="closeDialog" append-to-body>
      <div class="left-container">
        <h3>基础信息</h3>
        <div class="info-box">
          <el-descriptions title="" :column="3" size="medium">
            <el-descriptions-item label="载体名称">{{ form.name }}</el-descriptions-item>
            <el-descriptions-item label="rfid编码">{{ form.rfid }}</el-descriptions-item>
            <el-descriptions-item label="载体编号">{{ form.number }}</el-descriptions-item>
            <el-descriptions-item label="载体类型">{{ form.typeName }}</el-descriptions-item>
            <el-descriptions-item label="载体序列号">{{ form.deviceSerialNumber }}</el-descriptions-item>
            <el-descriptions-item label="文号">{{ form.documentNumber }}</el-descriptions-item>
            <el-descriptions-item label="部门">{{ form.departmentName }}</el-descriptions-item>
            <el-descriptions-item label="负责人">{{ form.responsiblePerson }}</el-descriptions-item>
            <el-descriptions-item label="当前持有者">{{ form.holderName }}</el-descriptions-item>
            <el-descriptions-item label="存放区域">{{ form.locationShow }}</el-descriptions-item>
            <el-descriptions-item label="存放柜子">{{ form.cabinetGroupName }}</el-descriptions-item>
            <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
          </el-descriptions>
        </div>
  
        <h3>保密信息</h3>
        <div class="info-box">
          <el-descriptions title="" :column="3" size="medium">
            <el-descriptions-item label="密级">{{ form.securityLevelName }}</el-descriptions-item>
          
            <el-descriptions-item label="保密期限截止日期">{{ form.secrecyEndTime }}</el-descriptions-item>
            <el-descriptions-item label="保密期限(天)">{{ form.secrecyPeriod }}</el-descriptions-item>
            <el-descriptions-item label="载体产生时间">{{ form.produceTime }}</el-descriptions-item>
            <el-descriptions-item label="使用寿命截至时间">{{ form.produceEndTime }}</el-descriptions-item>
            <el-descriptions-item label="使用寿命(天)">{{ form.usefulLife }}</el-descriptions-item>
          </el-descriptions>
        </div>
      <h3>知悉范围</h3>
      <el-table v-loading="loading" height="280" ref="userTable" :data="carrierColumn" >
        <el-table-column label="用户编号" align="center" prop="userId"  />
        <el-table-column label="用户名称" align="center" prop="userName":show-overflow-tooltip="true" />
        <el-table-column label="用户昵称" align="center" prop="nickName" :show-overflow-tooltip="true" />
        <el-table-column label="单位部门" align="center"  prop="dept.deptName" :show-overflow-tooltip="true" />
        <el-table-column label="手机号码" align="center"  prop="phonenumber"  width="120" />
        <el-table-column label="状态" align="center" key="status" >
          <template slot-scope="scope">
            <div>{{ scope.row.status === "0" ? "启用" : "停用" }}</div>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime"  width="160">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="carrier.total>0"
        :total="carrier.total"
        :page.sync="carrier.pageNum"
        :limit.sync="carrier.pageSize"
      />
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="closeDialog">关 闭</el-button>
    </div>
    </el-dialog>
  </div>
</template>

<script>
import { listCheckin, getCheckin, delCheckin, addCheckin, updateCheckin,listCheckinRecords } from "@/api/carrier/checkin";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { mapGetters } from "vuex";
export default {
  name: "Checkin",
  data() {
    return {
      loading:false,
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
        date:[],
        name: null,
        number:null,
        applyNumber: null,
        applyTitle: null,
        purpose: null,
        level: null,
        applicant:null,
        applyType: null,
        state: null,
        processFlag: null,
        applicantDeptName: null,
        instanceId: null,
        type: null,
        securityLevel: null
      },
      form:{},
      carrierOptions: [],
      secrecyLevel:[],
      seletUser:[],
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    this.getList();
    this.listData();
    this.getlistUser();
  },
  computed: {
    ...mapGetters(['userId']) 
  },
  computed: {
    carrierColumn() {
      if (this.carrier.list.length > 0) {
        this.carrier.total = this.carrier.list.length
        return this.carrier.list.slice((this.carrier.pageNum - 1) * this.carrier.pageSize , this.carrier.pageNum * this.carrier.pageSize)
      }
    }
  },
  methods: {
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999})
      this.seletUser = req.rows
      // this.seletUser = req.rows.map(e=>{
      //   return {
      //     ...e,
      //     copyUserName: `${e.nickName} (${e.userName})`
      //   }
      // })
    },
    closeDialog(){
      this.form = {}
      this.carrier = {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
      this.open = false
    },
    // 查询字典
    async listData() {
      let res = await listData({ dictType: 'carrier_type' })
      this.carrierOptions = res.rows
      let req = await listData({ dictType: 'secrecy_level' })
      this.secrecyLevel = req.rows
    },
    /** 查询载体登记申请列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        startTime: this.queryParams.date.length? this.queryParams.date[0] : '',
        endTime: this.queryParams.date.length? this.queryParams.date[1] : '',
      }
      listCheckinRecords(params).then(response => {
        this.checkinList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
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
    /** 修改按钮操作 */
    handleUpdate(row,type) {
      getCheckin(row.id).then(response => {
        this.form = response.data;
        this.open = true;
        this.carrier.list = this.seletUser.filter(item1 => 
          response.data.scopeList.some(item2=> item1.userId == item2.userId)
        )
        this.title = '记录详情'
        this.carrier.total = this.carrier.list.length
        this.loading = false;
      })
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
.info-box {
  border: 1px solid rgb(220, 223, 230);
  border-radius: 5px;
  padding: 10px;
  background-color: rgba(220, 223, 230, 0.20);
  margin-bottom: 15px;
}
</style>
