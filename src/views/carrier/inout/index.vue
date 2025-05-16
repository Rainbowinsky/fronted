<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="inoutNumber">
        <el-input v-model="queryParams.inoutNumber" placeholder="请输入申请单号" clearable />
      </el-form-item>
      <el-form-item label="申请标题" prop="inoutTitle">
        <el-input v-model="queryParams.inoutTitle" placeholder="请输入申请标题" clearable />
      </el-form-item>
      <!-- <el-form-item label="申请类型" prop="level">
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
      </el-form-item> -->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['carrier:inout:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['carrier:inout:remove']">删除</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="inoutList">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="编号" align="center" prop="number" /> -->
      <el-table-column label="申请单号" align="center" prop="inoutNumber" />
      <el-table-column label="申请标题" align="center" prop="inoutTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <!-- <el-table-column label="申请类型" align="center" prop="level" >
        <template slot-scope="{row}">
          <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
        </template>
</el-table-column> -->
      <!-- <el-table-column label="申请人" align="center" prop="applicant" /> -->
      <el-table-column label="预计申领日期" align="center" prop="inoutDate" width="180"></el-table-column>
      <el-table-column label="状态" align="center" prop="state">
        <!-- <template slot-scope="{row}">
          <div style="color: #07c854;" v-if="statusOption.length">
            {{statusOption.find(e => e.dictValue == row.state).dictLabel}}
          </div>
        </template> -->
        <template slot-scope="scope">
          <dict-tag :options="dict.type.inout_status" :value="scope.row.state" />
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
          <el-button size="mini" type="text" @click="handleWithdraw(scope.row)"
            v-if="scope.row.state == 1">撤销</el-button>
          <el-button size="mini" type="text" @click="handleUpdate(scope.row, 'onceMore')"
            v-if="scope.row.state == -1 || scope.row.state == -2">再次提交</el-button>
          <el-button size="mini" type="text" @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:inout:remove']">删除</el-button>
          <el-button size="mini" type="text" @click="handleApprove(scope.row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改载体出入申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" :before-close="cancel" append-to-body>
      <el-form id="printForm" ref="form" class="class_form" :model="form" :rules="rules" label-width="110px"
        :inline="true">
        <!--        <el-form-item label="申请单号" prop="inoutNumber">-->
        <!--          <el-input v-model="form.inoutNumber" :disabled="disabled" placeholder="请输入申请单号" />-->
        <!--        </el-form-item>-->
        <!--        <el-form-item label="申请标题" prop="inoutTitle">-->
        <!--          <el-input v-model="form.inoutTitle" :disabled="disabled" placeholder="请输入任务标题" />-->
        <!--        </el-form-item>-->
        <el-form-item label="用途" prop="purpose">
          <el-input v-model="form.purpose" :disabled="disabled" placeholder="请输申请用途" />
        </el-form-item>
        <el-form-item label="预计带出时间" prop="inoutDate">
          <el-date-picker clearable v-model="form.inoutDate" type="date" value-format="yyyy-MM-dd"
            :picker-options="pickerStartDate" :disabled="disabled" placeholder="请选择">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="预计归还时间" prop="returnDate">
          <el-date-picker clearable v-model="form.returnDate" type="date" value-format="yyyy-MM-dd" :disabled="disabled"
            :picker-options="pickerEndDate" placeholder="请选择">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="外出通道门" prop="doorId">
          <el-cascader ref="doorIds-cascader" :options="areaOptions"
                       @change="handleAreaChange" :disabled="disabled" :props="{
                           multiple: true,
                           checkStrictly: false,
                           label: 'name',
                           value: 'id',
                  }" clearable></el-cascader>
<!--          <el-select v-model="form.doorId" :disabled="disabled" placeholder="请选择">-->
<!--            <el-option v-for="item in outDoorsOption" :key="item.id" :label="item.name" :value="item.id">-->
<!--            </el-option>-->
<!--          </el-select>-->
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input style="width: 550px;" type="textarea" :rows="3" v-model="form.remark" :disabled="disabled"
            placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <h2>外出载体</h2>
      <div v-if="!disabled">
        <select-carrier :userField="'inoutTo'" :seletUser="seletUser" ref="seltCarrier" />
      </div>
      <div v-else>
        <el-table v-loading="loading" :data="columnList">
          <el-table-column label="载体编号" align="center" prop="carrierSn" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="stateName"></el-table-column>
          <el-table-column label="外带人" align="center" prop="inoutToName"></el-table-column>
        </el-table>
        <pagination v-show="viewPage.total > 0" :total="viewPage.total" :page.sync="viewPage.pageNum"
          :limit.sync="viewPage.pageSize" />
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
import { listInout, getInout, delInout, addInout, updateInout, postExamineRevoke } from "@/api/carrier/inout";
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getOutDoors } from "@/api/carrier/CarrierInfo";
import { listUser } from "@/api/system/user";
import SelectCarrier from "@/components/SelectCarrier/index.vue";
import { getLocationIndoor } from '@/api/carrier/borrow'

export default {
  name: "Inout",
  dicts: ['inout_status'],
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
      // 载体出入申请表格数据
      inoutList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      disabled: false,
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        inoutNumber: '',
        inoutTitle: '',
      },
      pickerStartDate: this.disabledStartDate(),
      pickerEndDate: this.disabledEndDate(),
      carrierOptions: [],
      levelOption: [],
      secrecyLevel: [],
      statusOption: [],
      seletUser: [],
      outDoorsOption: [],
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel: '',
      },
      viewPage: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      // 表单参数
      form: {
        inoutNumber: '',
        inoutTitle: '',
        purpose: '',
        inoutDate: '',
        returnDate: '',
        inoutDetails: [],
        remark: '',
      },
      // 表单校验
      rules: {
        // inoutNumber: [
        //   { required: true, message: "申请单号不能为空", trigger: "blur" }
        // ],
        // inoutTitle: [
        //   { required: true, message: "标题不能为空", trigger: "blur" }
        // ],
        inoutDate: [
          { required: true, message: "预计带出时间不能为空", trigger: "blur" }
        ],
        returnDate: [
          { required: true, message: "预计归还时间不能为空", trigger: "blur" }
        ],
        purpose: [
          { required: true, message: "用途不能为空", trigger: "blur" }
        ],
      },
      areaOptions: [],
      selectDoorValue:[]
    };
  },
  components: {
    SelectCarrier
  },
  computed: {
    columnList() {
      console.log(this.form.inoutDetails, 'inoutDetails')
      if (this.form.inoutDetails.length > 0) {
        this.viewPage.total = this.form.inoutDetails.length
        return this.form.inoutDetails.slice((this.viewPage.pageNum - 1) * this.viewPage.pageSize, this.viewPage.pageNum * this.viewPage.pageSize)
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
    this.statusOption = await this.getlistData('inout_status')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      listInout(this.queryParams).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    disabledStartDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.returnDate) {
            return time.getTime() > new Date(that.form.returnDate).getTime();
          } else {
            return false
          }
        },
      }
    },
    disabledEndDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.inoutDate) {
            return time.getTime() < new Date(that.form.inoutDate).getTime() - 8.64e7;
          } else {
            return false
          }
        },
      }
    },
    // 取消按钮
    cancel() {
      this.$refs.seltCarrier.resetCarrierQuery()
      this.$refs.seltCarrier.carrier = {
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
        inoutNumber: '',
        inoutTitle: '',
        purpose: '',
        inoutDate: '',
        returnDate: '',
        inoutDetails: [],
        remark: '',
      };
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
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 99999 })
      this.seletUser = req.rows.map(e => {
        return {
          ...e,
          copyUserName: `${e.nickName} (${e.userName})`
        }
      })
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.getlistUser();
      this.getlistLocation();
      this.open = true;
      this.$nextTick(() => {
        this.$refs.seltCarrier.init()
      })
      this.title = "添加出入申请";
    },
    /** 修改按钮操作 */
    async handleUpdate(row, type) {
      this.disabled = type == 'view'
      const id = row.id || this.ids
      await this.getlistUser();
      await this.getOutDoors();
      getInout(id).then(response => {
        this.form = response.data;
        this.title = type == 'view' ? "修改载体出入申请" : '添加出入申请';
        this.open = true;
        if (type == 'onceMore') {
          delete this.form.id
          this.$nextTick(() => {
            this.$refs.seltCarrier.init()
          })
        }
      });
    },
    handleApprove(row) {
      this.$router.push({
        path: '/inout/inoutDateils',
        query: {
          id: row.id,
        }
      })
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let selectList = this.$refs.seltCarrier.selectList
          if (selectList.length > 0) {
            for (let i = 0; i < selectList.length; i++) {
              if (!selectList[i].inoutTo) {
                this.$message.warning(selectList[i].number + '载体未选择带出人')
                return
              }
            }

            let inoutDetails = selectList.filter(e => e.inoutTo).map(key => {
              return {
                ...key,
                carrierSn: key.number,
                carrierId: key.id,
                carrierName: key.name,
                id: '',
              }
            })

            let params = {
              ...this.form,
              inoutDetails: inoutDetails
            }
            addInout(params).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.cancel();
              this.getList();
            });
          } else {
            this.$message.warning('请选择载体')
            return
          }






        }
      });
    },
    handleWithdraw(row) {
      this.$modal.confirm('是否确认撤销').then(async () => {
        let params = {
          approvalStatus: '-1', //撤回
          businessId: row.id,
          carrierId: row.carrierId,
          instanceId: row.instanceId,
        }
        let res = await postExamineRevoke(params)
        if (res.code == 200) {
          this.$message.success('撤销成功')
          this.getList()
        }
      })
    },
    async getScopeCarrier() {
      this.dataLoading = true
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({ pageNum, pageSize, ...this.dialogForm })
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
      this.dataLoading = false
    },
    async getOutDoors() {
      let res = await getOutDoors()
      this.outDoorsOption = res.rows || []
    },
    selectUserChange(value, row) {
      let inoutToName = this.seletUser.find(e => e.userId == value).nickName
      this.$set(row, 'inoutToName', inoutToName)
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
      if (refresh) this.handleCarrierQuery()
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function () {
        return delInout(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/inout/export', {
        ...this.queryParams
      }, `inout_${new Date().getTime()}.xlsx`)
    },
    /**加载区域信息*/
    async getlistLocation() {
      let res = await getLocationIndoor();
      this.locationOptions = res.data || [];
      console.log(res.data);
      this.areaOptions = this.handleTree(res.data);
    },
    handleAreaChange(value) {
      console.log(value);
      if (value) {
        this.selectDoorValue = value[value.length - 1];
        console.log(this.selectDoorValue);
        let tmpArr = [];
        for (let i = 0; i < this.selectDoorValue.length; i++) {
          for (let j = 0; j <this.locationOptions.length; j++) {
            if(this.selectDoorValue[i] === this.locationOptions[j].id&&this.locationOptions[j].type === "inductionDoor"){
              tmpArr.push(this.selectDoorValue[i]);
            }
          }
        }
        this.form.doorId = tmpArr.join(",");
        console.log(this.form.doorId);
        // this.form.doorId = value[value.length - 1]
      }
    },
  }
};
</script>
