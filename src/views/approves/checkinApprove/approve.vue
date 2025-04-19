<template>
  <div class="app-container container">
    <div class="left-container">
      <h4>基础信息</h4>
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

      <h4>保密信息</h4>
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

      <h4>知悉范围</h4>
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
import { getCheckin } from "@/api/carrier/checkin";
import approveFlow from "@/components/approveFlow/index"
// import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";
import { getFlowInstanceId, postCheckExamine } from "@/api/flow/instance";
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
      this.getCheckin(id)
    })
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
        businessType:1, //登记
        nodeId,
        carrierId: this.form.carrierId,
        businessId: this.form.id,
        approvalOpinion: this.remkerForm.approvalOpinion
      }
      let res = await postCheckExamine(params)
      if (res.code == 200) {
        this.handleBack(true)
      }
    },
    handleBack(boole) {
      this.$router.push({
        name: 'CheckinApprove',
        params:{refresh:boole}
      })
    },
    getCheckin(id) {
      this.loading = true;
      getCheckin(id).then(response => {
        this.getFlowInstanceId(response.data.instanceId)
        this.form = response.data;
        this.carrier.list = this.userList.filter(item1 => 
          response.data.scopeList.some(item2=> item1.userId == item2.userId)
        )
        this.carrier.total = this.carrier.list.length
        this.loading = false;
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
.info-box {
  border: 1px solid rgb(220, 223, 230);
  border-radius: 5px;
  padding: 10px;
  background-color: rgba(220, 223, 230, 0.20);
  margin-bottom: 15px;
}

.container{
  display: flex;
  .left-container{
    width: 65%;
    // height: 100%;
    overflow: auto;
    border-right: 1px solid #ccc;
    padding-right: 12px;
    margin-right: 12px;
    .btn-container{
      width: 100%;
      display: flex;
      justify-content: center;
      margin-top: 12px;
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

