<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <!-- <el-form-item label="申请单号" prop="applyNumber">
        <el-input
          v-model="queryParams.applyNumber"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item> -->
      <el-form-item label="申请标题" prop="applyTitle">
        <el-input
          v-model="queryParams.applyTitle"
          placeholder="请输入申请单号"
          clearable
        />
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
    <el-table v-loading="loading" :data="distributeList">
      <!-- <el-table-column label="编号" align="center" prop="code" /> -->
      <!-- <el-table-column label="申请单号" align="center" prop="borrowNumber" /> -->
      <el-table-column label="申请标题" align="center" prop="applyTitle" />
      <el-table-column label="申请用途" align="center" prop="purpose" />
      <!-- <el-table-column label="申请类型" align="center" prop="levelName" /> -->
      <el-table-column label="申请人" align="center" prop="applicantName" />
      <el-table-column label="经办人" align="center" prop="operators" />
      <el-table-column label="预计申请日期" align="center" prop="distributeDate" width="180">
      </el-table-column>
      <!-- <el-table-column label="单据状态" align="center" prop="state" /> -->
      <el-table-column label="状态" align="center" prop="stateName" >
        <!-- <template slot-scope="{row}">
          <div style="color: #07c854;">{{ row.stateName }}</div>
        </template> -->
        <template slot-scope="scope">
          <dict-tag  :options="dict.type.distribute_status" :value="scope.row.state" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['carrier:borrow:edit']"
          >分发</el-button>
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
        <el-descriptions-item label="申请单号">{{ form.applyNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.applyTitle }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计申请时间">{{ form.distributeDate }}</el-descriptions-item>
        <el-descriptions-item label="预计归还时间">{{ form.actualDistributeDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <div>
        <div class="dlog_title">
          <h3>分发载体</h3>
          <el-button type="primary" size="mini" @click="submitForm" v-if="!disabled" :disabled="!distributeDetailList.length">批量分发</el-button>
        </div>
        <el-table v-loading="loading" ref="multipleTable" :data="borrowColumn" @selection-change="handleSelectionChange">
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
              >分发</el-button>
              <span v-else style="font-size: 12px;">已分发</span>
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
import { listDistribute,getDistribute, postUseDistribute } from "@/api/carrier/distribute";
import { listData } from "@/api/system/dict/data";

export default {
  name: "distributeManager",
  dicts:['distribute_status'],
  data() {
    return {
      // 遮罩层
      loading: true,
      ids: [],
      single: true,
      multiple: true,
      showSearch: true,
      total: 0,
      distributeList: [],
      title: "",
      open: false,
      disabled:false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        level: '',
        applyTitle:'',
      },
      levelOption:[],
      statusOption: [],
      borrowCarrierStatus:[],
      // 表单参数
      form: {
        applyNumber:'',
        applyTitle:'',
        applicant: '',
        applicantName:'',
        allowInout: '',
        borrowDate: '',
        purpose:'',
        returnDate: '',
        doorId: '',
        distributeDetailList:[],
      },
      distributeDetailList:[],
      borrowPages: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
  computed: {
    borrowColumn() {
      if (this.form.distributeDetailList.length > 0) {
        this.borrowPages.total = this.form.distributeDetailList.length
        return this.form.distributeDetailList.slice((this.borrowPages.pageNum - 1) * this.borrowPages.pageSize , this.borrowPages.pageNum * this.borrowPages.pageSize)
      }
    }
  },
  async created() {
    this.getList();
    this.levelOption = await this.getlistData('distribute_level')
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    /** 查询借阅申请列表 */
    getList() {
      this.loading = true;
      listDistribute({...this.queryParams,stateName:'2,3'}).then(response => {
        this.distributeList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.distributeDetailList = []
      this.open = false;
      if (!this.disabled && this.form.distributeDetailList.some(e=> e.state == '1')) {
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
        distributeDetailList:[],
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
    /** 修改按钮操作 */
    handleUpdate(row, type) {
      this.disabled = type == 'view'
      const id = row.id
      getDistribute(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = type == 'view' ? "详情" : '分发';
      });
    },
    selectable(row, index) {
      return row.state == '0'
    },
    selectAll() {
      this.$refs.multipleTable.toggleAllSelection();
    }, 
    handleSelectionChange(rows) {
      this.distributeDetailList = rows
    },
    async handleUse(row) {
      this.$modal.confirm('是否确认分发').then(async () => {
        let res = await postUseDistribute({carrDistributeDetaiList:[row]})
        if (res.code == 200) {
          this.$modal.msgSuccess("分发成功");
          getDistribute(this.form.id).then(response => {
            this.form = response.data;
          });
        }
      }).catch(() => {});
      
    },
    /** 提交按钮 */
    async submitForm() {
      this.$modal.confirm('是否确认批量分发').then(async () => {
        let res = await postUseDistribute({carrDistributeDetaiList:this.distributeDetailList})
        if (res.code == 200) {
          this.cancel()
          this.getList()
          // this.postBorrowLogLogs(params.distributeDetailList)
        }
      }).catch(() => {});
    },
    // async postBorrowLogLogs(borrowList) {
    //   let list = borrowList.map(item => {
    //     return {
    //       ...item,
    //       operName: '',
    //       id:'',
    //     }
    //   })
    //   await postBorrowLogLogs(list)
    // },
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

