<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="inoutNumber">
        <el-input
          v-model="queryParams.inoutNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item label="申请标题" prop="inoutTitle">
        <el-input
          v-model="queryParams.inoutTitle"
          placeholder="请输入申请标题"
          clearable
        />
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
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:inout:export']"
        >导出</el-button>
      </el-col> -->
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
        <template slot-scope="{row}">
          <div style="color: #07c854;" v-if="statusOption.length">
            {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['carrier:inoutUse:edit']"
          >出入确认</el-button>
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

    <!-- 添加或修改载体出入申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" @close="cancel" append-to-body>
      <el-descriptions title="" :column="2" size="medium">
        <el-descriptions-item label="申请单号">{{ form.inoutNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.inoutTitle }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计带出时间">{{ form.inoutDate }}</el-descriptions-item>
        <el-descriptions-item label="预计归还时间">{{ form.actualInoutDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <div>
        <div class="dlog_title">
          <h3>外带载体</h3>
          <el-button type="primary" size="mini" @click="submitForm" v-if="!disabled" :disabled="!inoutDetails.length">批量领用</el-button>
        </div>
        <el-row :gutter="20">
          <el-table v-loading="loading" :data="columnList" ref="userTable" @selection-change="handleSelectionChange" >
            <el-table-column type="selection" :selectable="selectable" width="50" align="center" />
            <el-table-column label="载体编号" align="center" prop="carrierSn" />
            <el-table-column label="载体名称" align="center" prop="carrierName" />
            <el-table-column label="责任人" align="center" prop="responsiblePerson" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="保密级别" align="center" prop="securityLevelName" />
            <el-table-column label="状态" align="center" prop="stateName" >
              <template slot-scope="scope">
                <div>{{ scope.row.state == '0' ? '未领用' : '已领用' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="外带人" align="center" prop="inoutToName" ></el-table-column>
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width" v-if="!disabled">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                v-if="scope.row.state==0"
                @click="handleUse(scope.row)"
              >外带确认</el-button>
              <span v-else style="font-size: 12px;">已外带</span>
            </template>
          </el-table-column>
          </el-table>
          <pagination
            v-show="viewPage.total>0"
            :total="viewPage.total"
            :page.sync="viewPage.pageNum"
            :limit.sync="viewPage.pageSize"
          />
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getSelectUsingList, getInout, delInout, postSubmitOneUsing, postSubmitUsing } from "@/api/carrier/inout";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";

export default {
  name: "Inout",
  data() {
    return {
      // 遮罩层
      loading: true,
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
        inoutNumber: '',
        inoutTitle:'',
      },
      carrierOptions: [],
      levelOption:[],
      secrecyLevel: [],
      seletUser: [],
      statusOption:[],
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
        inoutNumber:'',
        inoutTitle:'',
        purpose:'',
        inoutDate:'',
        actualInoutDate: '',
        inoutDetails:[],
        remark:'',
      },
      inoutDetails:[],
      // 表单校验
      rules: {
        inoutNumber: [
          { required: true, message: "申请单号不能为空", trigger: "blur" }
        ],
        inoutTitle: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        inoutDate: [
          { required: true, message: "预计带出时间不能为空", trigger: "blur" }
        ],
        actualInoutDate: [
          { required: true, message: "预计归还时间不能为空", trigger: "blur" }
        ],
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
    columnList() {
      if (this.form.inoutDetails.length > 0) {
        this.viewPage.total = this.form.inoutDetails.length
        return this.form.inoutDetails.slice((this.viewPage.pageNum - 1) * this.viewPage.pageSize , this.viewPage.pageNum * this.viewPage.pageSize)
      }
    }
  },
  async created() {
    this.getList();
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
    this.statusOption = await this.getlistData('borrow_status')
  },
  // async created() {
  //   this.getList();
  //   // this.bizCodeOption = await this.getlistData('biz_code')
  //   this.carrierOptions = await this.getlistData('carrier_type')
  //   this.carrierStatusOption = await this.getlistData('borrow_carrier_status')
  //   this.levelOption = await this.getlistData('borrow_level')
  // },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询载体出入申请列表 */
    getList() {
      this.loading = true;
      getSelectUsingList(this.queryParams).then(response => {
        this.inoutList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      if (!this.disabled && this.form.inoutDetails.some(e=> e.state == '1')) {
        this.getList()
      }
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        inoutNumber:'',
        inoutTitle:'',
        purpose:'',
        inoutDate:'',
        actualInoutDate: '',
        inoutDetails:[],
        remark:'',
      };
      this.disabled = false;
      this.inoutDetails = []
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
      const id = row.id
      this.disabled = type == 'view'
      getInout(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "载体出入领用";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$modal.confirm('是否确认批量外带').then(async () => {
        let params = {
          ...this.form,
          inoutDetails: this.inoutDetails.map(e => {
            return {
              ...e,
              state: '1',
            }
          })
        }
        let res = await postSubmitUsing(params)
        if (res.code == 200) {
          this.$modal.msgSuccess("外带成功");
          this.cancel()
          this.getList()
          // this.postBorrowLogLogs(params.inoutDetails)
        }
      }).catch(() => {});
    },
    handleUse(row) {
      this.$modal.confirm('是否确认外带').then(async () => {
        let params = {
          ...row,
          state:'1', // 借阅中
        }
        let res = await postSubmitOneUsing(params)
        console.log(res,'resres')
        if (res.code == 200) {
          this.$modal.msgSuccess("外带成功");
          getInout(this.form.id).then(response => {
            this.form = response.data;
          });
        }
      }).catch(() => {});
    },
    handleSelectionChange(rows) {
      this.inoutDetails = rows
    },
    selectable(row, index) {
      return row.state == '0'
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除载体出入申请编号为"' + ids + '"的数据项？').then(function() {
        return delInout(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/inout/export', {
        ...this.queryParams
      }, `inout_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
