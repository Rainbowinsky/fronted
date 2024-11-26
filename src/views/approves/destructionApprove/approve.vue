<template>
  <div class="app-container container">
    <div class="left-container">
      <el-descriptions title="" :column="2" size="medium">
        <el-descriptions-item label="申请单号">{{ form.destructionNumber }}</el-descriptions-item>
        <el-descriptions-item label="申请标题">{{ form.destructionNumber }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ form.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计销毁时间">{{ form.destructionDate }}</el-descriptions-item>
        <el-descriptions-item label="送销人">{{ form.destructionBy }}</el-descriptions-item>
        <el-descriptions-item label="销毁方式">{{ form.levelName }}</el-descriptions-item>
        <el-descriptions-item label="通道门" v-if="form.level == '1'">{{ form.doorName }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>
      <h4>销毁载体</h4>
      <el-table v-loading="loading" :data="columnList" >
        <el-table-column label="载体编号" align="center" prop="carrierSn" />
        <el-table-column label="载体名称" align="center" prop="carrierName" />
        <el-table-column label="责任人" align="center" prop="responsiblePerson" />
        <el-table-column label="载体类型" align="center" prop="typeName" />
        <el-table-column label="保密级别" align="center" prop="securityLevelName" />
        <el-table-column label="状态" align="center" prop="stateName" ></el-table-column>
        <el-table-column label="送销人" align="center" prop="destructionByName" ></el-table-column>
      </el-table>
      <pagination
        v-show="pages.total>0"
        :total="pages.total"
        :page.sync="pages.pageNum"
        :limit.sync="pages.pageSize"
        />
      <el-form ref="form" style="margin-top: 40px;" :model="remkerForm" label-width="80px" v-if="displayBtn">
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
import { getDestruction } from "@/api/carrier/destruction";
import approveFlow from "@/components/approveFlow/index"
// import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { getFlowInstanceId, postCheckExamine } from "@/api/flow/instance";
import { postDestructionExamine } from "@/api/approve/index";
export default {
  name: "approve",
  data() {
    return {
      loading: true,
      form: {},
      userList: [],
      userListLoading: false,
      displayBtn:false, // 是否显示审批按钮
      userListOptions: [],
      userListSelections: [],
      userListSelection: {
      },
      remkerForm: {
        approvalOpinion:'', //审批意见
      },
      flowList:[],
      pages: {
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
    columnList() {
      if (this.form.destructionDetailList && this.form.destructionDetailList.length > 0) {
        this.pages.total = this.form.destructionDetailList.length
        return this.form.destructionDetailList.slice((this.pages.pageNum - 1) * this.pages.pageSize , this.pages.pageNum * this.pages.pageSize)
      }
    }
  },
  mounted() {
    let { id, viewType } = this.$route.query
    this.displayBtn = viewType == 'edit'
    this.getlistUser().then(() => {
      this.getInfo(id)
    })
  },
  methods: {
    handleAgree() {
      this.handleApprove(1)
    },
    handleReject() {
      this.handleApprove(2)
    },
    async handleApprove(approvalStatus) {
      let params = {
        instanceId: this.form.instanceId,
        approvalStatus,
        carrierId: this.form.carrierId,
        businessId: this.form.id,
        approvalOpinion: this.remkerForm.approvalOpinion
      }
      let res = await postDestructionExamine(params)
      if (res.code == 200) {
        this.handleBack(true)
      }
    },
    handleBack(boole) {
      if (!this.displayBtn) {
        // 申请列表页
        this.$router.push({ path: '/destruction/destruction' })
      } else {
        // 审批页
        this.$router.push({
          name: 'DestructionApprove',
          params:{refresh:boole}
        })
      }
    },
    getInfo(id) {
      this.loading = true;
      getDestruction(id).then(response => {
        this.loading = false;
        this.getFlowInstanceId(response.data.instanceId)
        this.form = response.data;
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
      margin: 12px 0;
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

