<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="申请单号" prop="borrowNumber">
        <el-input
          v-model="queryParams.borrowNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="borrowList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <!-- <el-table-column label="编号" align="center" prop="code" /> -->
      <el-table-column label="申请单号" align="center" prop="borrowNumber" />
      <el-table-column label="申请标题" align="center" prop="borrowTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <el-table-column label="申请类型" align="center" prop="level" >
        <template slot-scope="{row}">
          <div>{{ row.level == '0'? '内部借阅' : '外部借阅' }}</div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="申请人" align="center" prop="applicantName" /> -->
      <el-table-column label="预计申领日期" align="center" prop="borrowDate" width="180">
      </el-table-column>
      <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
      <el-table-column label="状态" align="center" prop="processFlag" >
        <!-- <template slot-scope="{row}">
          <div style="color: #07c854;" v-if="statusOption.length">
            {{ statusOption.find(e=>e.dictValue==row.state).dictLabel }}
          </div>
        </template> -->
        <template slot-scope="scope">
          <dict-tag   :options="dict.type.borrow_status" :value="scope.row.state" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['carrier:borrow:edit']"
          >领用</el-button>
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

    <!-- 添加或修改借阅申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" append-to-body>
      <el-descriptions title="" :column="2" size="medium">
        <el-descriptions-item label="申请单号">{{ form.borrowNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.borrowTitle }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计申领时间">{{ form.borrowDate }}</el-descriptions-item>
        <el-descriptions-item label="预计归还时间">{{ form.returnDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <div>
        <div class="dlog_title">
          <h3>领用载体</h3>
          <el-button type="primary" size="mini" @click="submitForm" v-if="!disabled" :disabled="!borrowDetails.length">批量领用</el-button>
        </div>
        <el-table v-loading="loading" ref="multipleTable" :data="borrowColumn" @selection-change="handleSelectionChange">
          <el-table-column type="selection" :selectable="selectable" width="50" align="center" />
          <el-table-column label="载体编码"  prop="carrierSn" width="85" align="center" />
          <el-table-column label="载体名称" align="center" prop="carrierName" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="state">
            <template slot-scope="{row}">
              <div style="color: #07c854;" v-if="borrowCarrierStatus.length">
                {{ borrowCarrierStatus.find(e=>e.dictValue==row.state).dictLabel }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width" v-if="!disabled">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                v-if="scope.row.state=='0'"
                @click="handleUse(scope.row)"
              >领用</el-button>
              <span v-else style="font-size: 12px;">已领用</span>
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
import { getBorrowingList, getBorrow, delBorrow, postSubmitBorrowing, postBorrowLogLogs, postSubmitOneBorrowing} from "@/api/carrier/borrow";
import { listData } from "@/api/system/dict/data";


export default {
  name: "Borrow",
  dicts: ['borrow_status'],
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
      // 借阅申请表格数据
      borrowList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      disabled:false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        borrowNumber:'',
      },
      statusOption: [],
      borrowCarrierStatus:[],
      // 表单参数
      form: {
        borrowNumber:'',
        borrowTitle:'',
        applicant: '',
        applicantName:'',
        allowInout: '',
        borrowDate: '',
        purpose:'',
        returnDate: '',
        doorId: '',
        borrowDetails:[],
      },
      borrowDetails:[],
      borrowPages: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
  computed: {
    borrowColumn() {
      if (this.form.borrowDetails.length > 0) {
        this.borrowPages.total = this.form.borrowDetails.length
        return this.form.borrowDetails.slice((this.borrowPages.pageNum - 1) * this.borrowPages.pageSize , this.borrowPages.pageNum * this.borrowPages.pageSize)
      }
    }
  },
  async created() {
    this.getList();
    // 借阅状态
    this.statusOption = await this.getlistData('borrow_status')
    // 借阅载体状态
    this.borrowCarrierStatus = await this.getlistData('borrow_carrier_status')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询借阅申请列表 */
    getList() {
      this.loading = true;
      getBorrowingList(this.queryParams).then(response => {
        this.borrowList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.borrowDetails = []
      this.open = false;
      if (!this.disabled && this.form.borrowDetails.some(e=> e.state == '1')) {
        this.getList()
      }
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        borrowNumber:'',
        borrowTitle:'',
        applicant: '',
        applicantName:'',
        allowInout: '',
        borrowDate: '',
        purpose:'',
        returnDate: '',
        doorId: '',
        borrowDetails:[],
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
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加借阅申请";
    },
    /** 修改按钮操作 */
    handleUpdate(row, type) {
      this.disabled = type == 'view'
      const id = row.id || this.ids
      getBorrow(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = type == 'view' ? "详情" : '领用';
      });
    },
    selectable(row, index) {
      return row.state == '0'
    },
    selectAll() {
      this.$refs.multipleTable.toggleAllSelection();
    },
    handleSelectionChange(rows) {
      this.borrowDetails = rows
    },
    async handleUse(row) {
      this.$modal.confirm('是否确认领用').then(async () => {
        let params = {
          ...row,
          state:'1', // 借阅中
        }
        let res = await postSubmitOneBorrowing(params)
        if (res.code == 200) {
          this.$modal.msgSuccess("领用成功");
          getBorrow(this.form.id).then(response => {
            this.form = response.data;
          });
        }
      }).catch(() => {});
    },
    /** 提交按钮 */
    async submitForm() {
      this.$modal.confirm('是否确认批量领用').then(async () => {
        let params = {
          ...this.form,
          borrowDetails: this.borrowDetails.map(e => {
            return {
              ...e,
              state: '1',
            }
          })
        }
        let res = await postSubmitBorrowing(params)
        if (res.code == 200) {
          this.cancel()
          this.getList()
          //this.postBorrowLogLogs(params.borrowDetails)
        }
      }).catch(() => {});
    },
    async postBorrowLogLogs(borrowList) {
      let list = borrowList.map(item => {
        return {
          ...item,
          operName: '领用',
          id:'',
        }
      })
      await postBorrowLogLogs(list)
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delBorrow(ids);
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
<style lang="scss" scoped>
.dlog_title{
  display: flex;
  align-items: center;
  h3{
    margin-right: 12px;
  }
}
</style>

