<template>
  <div class="app-container container">
    <div class="left-container">
      <el-descriptions title="用户信息" :column="2" size="medium">
        <el-descriptions-item label="申请单号">{{ form.borrowNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.borrowTitle }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="申请类型">{{ form.level }}</el-descriptions-item>
        <el-descriptions-item label="预计申领时间">{{ form.borrowDate }}</el-descriptions-item>
        <el-descriptions-item label="预计归还时间">{{ form.returnDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <h4>借阅载体</h4>
      <el-table v-loading="loading" :data="form.borrowDetails" >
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
      <!-- <pagination
      v-show="borrowPages.total>0"
      :total="borrowPages.total"
      :page.sync="borrowPages.pageNum"
      :limit.sync="borrowPages.pageSize"
      /> -->
      <el-form ref="form" style="margin-top: 20px;" :model="remkerForm" label-width="80px" v-if="displayBtn">
        <el-form-item label="审批意见">
          <el-input v-model="remkerForm.approvalOpinion" type="textarea" placeholder="请输入审批意见" />
        </el-form-item>
      </el-form>
      <div class="btn-container">
        <template v-if="displayBtn">
          <el-button type="primary" @click="handleAgree">同 意</el-button>
          <el-button type="danger" @click="handleReject">驳 回</el-button>
        </template>
        <el-button @click="handleBack">返 回</el-button>
      </div>
    </div>
    <div class="right-container">
      <approve-flow :flowList="flowList"></approve-flow>
    </div>
  </div>
</template>

<script>
import approveFlow from "@/components/approveFlow/index";
import { getBorrow } from "@/api/carrier/borrow";
import { listUser } from "@/api/system/user";
import { listData } from "@/api/system/dict/data";
import { getFlowInstanceId, postCheckExamine } from "@/api/flow/instance";
export default {
  name: "approve",
  data() {
    return {
      loading: true,
      form: {},
      userList: [],
      displayBtn:false, // 是否显示审批按钮
      carrierStatusOption:[],
      userListSelection: {
      },
      remkerForm: {
        approvalOpinion:'', //审批意见
      },
      flowList:[],
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  components: {
    approveFlow
  },
  computed: {
    carrierColumn() {
      if (this.carrier.list.length > 0) {
        this.carrier.total = this.carrier.list.length
        return this.carrier.list.slice((this.carrier.pageNum - 1) * this.carrier.pageSize , this.carrier.pageNum * this.carrier.pageSize)
      }
    }
  },
  mounted() {
    let { id, viewType } = this.$route.query
    this.displayBtn = viewType == 'edit'
    this.getlistUser().then(() => {
      this.getFlowdetails(id)
    })
  },
  async created () {
    this.carrierStatusOption = await listData({ dictType:'borrow_carrier_status' })
  },
  methods: {
    handleAgree() {
      this.postCheckExamine(1)
    },
    handleReject() {
      this.postCheckExamine(2)
    },
    async postCheckExamine(approvalStatus) {
      let nodeId = ''
      let list = this.flowList.slice(0, this.flowList.length - 1)
      for (let i = 0; i < list.length; i++) {
        if (list[i].approvalType == 2 ) {
          // 或签
          let item = list[i].staffList.find(e => e.approvalStatus !== null)
          if (item) {
            nodeId = i == list.length-1? '' : list[i+1].nodeCode
            break
          }
        } else {
          let item = list[i].staffList.find(e => e.approvalStatus == null)
          if (item) {
            nodeId = list[i].nodeCode
            break
          }
        }
      }
      let params = {
        instanceId: this.form.instanceId,
        approvalStatus,
        nodeId,
        carrierId: this.form.carrierId,
        approvalOpinion: this.remkerForm.approvalOpinion
      }
      let res = await postCheckExamine(params)
      if (res.code == 200) {
        this.handleBack()
      }
    },
    handleBack() {
      this.$router.push({ path: '/approves/checkinApprove' })
    },
    getFlowdetails(id) {
      this.loading = true;
      getBorrow(id).then(response => {
        this.loading = false;

        this.getFlowInstanceId(response.data.instanceId)
        this.form = response.data;
        this.carrier.list = this.userList.filter(item1 => 
          response.data.scopeList.some(item2=> item1.userId == item2.userId)
        )
        this.carrier.total = this.carrier.list.length
      });
    },
    // 获取流程
    async getFlowInstanceId(instanceId) {
      let res = await getFlowInstanceId(instanceId)
      this.flowList = res.data || []
    },
    async getlistUser() {
      let res = await listUser({ pageSize: 9999, pageNum: 1 })
      this.userList = res.rows
    },
  }
};
</script>
<style lang="scss" scoped>
.container{
  display: flex;
  .left-container{
    width: 65%;
    height: 100%;
    overflow: auto;
    border-right: 1px solid #ccc;
    padding-right: 12px;
    margin-right: 12px;
    .btn-container{
      width: 100%;
      display: flex;
      justify-content: center;
      margin-bottom: 12px;
    }
  }
  .right-container{
    width: 35%;
    .right-container-title{
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 12px;
    }
  }
}

</style>

