<template>
    <div class="flowChart">
      <div class="title">审批流程</div>
      <el-timeline>
        <el-timeline-item
        v-for="(item, index) in processList"
        :key="item.content"
        :icon="item.icon">
          <div class="title_item">{{ item.content}}</div>
          <!-- <div class="title_item_user" v-if="index != processList.length-1">审批人<i>*</i></div> -->
          <div class="approve_item">
            <div class="left_user">
              <div class="approve_user" v-for="(users,idx) in item.staffList" :key="users.userId">
                <span class="user_name">{{ users.userName }}</span>
                <span>
                  <i class="el-icon-success" v-if="users.approvalStatus == 1"> 已同意</i>
                  <i class="el-icon-error" v-if="users.approvalStatus == 2"> 驳回</i>
                  <i v-if="users.approvalStatus == 0"> 审批中</i>
                </span>
                <span>{{ users.approvalTime }}</span>
              </div>
            </div>
            <div class="right_way" v-if="index != processList.length-1 && item.staffList.length>1">
              <el-radio-group class="radio_group" v-model="item.approvalType">
                <el-radio 
                  v-for="check in wayList"
                  :key="check.value"
                  :label="check.value"
                  disabled
                  >{{ check.label }}</el-radio>
              </el-radio-group>
            </div>
          </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>
<script>
export default {
  name: "approveFlow",
  props: {
    flowList: {
      type: Array,
      default: () => [],
    }
  },
  data() {
    return {
      loading: true,
      form: {},
      userPages: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      processList: [],
      userList: [],
      userListLoading: false,
      userListOptions: [],
      userListSelections: [],
      userListSelection: {
      },
      numMap:{
        1: '一',
        2: '二',
        3: '三',
        4: '四',
        5: '五',
        6: '六',
      },
      wayList:[
        {label:'会签',value:1},
        {label:'或签',value:2},
        {label:'顺序签',value:3},
      ],
    };
  },
  watch: {
    flowList: {
      handler(val) {
        this.handlerFlowList(val)
      },
      deep: true
    }
  },
  mounted() {
  },
  methods: {
    handlerFlowList(list) {
      if(!list.length) return
      list.forEach((item, index) => {
        if (index !== list.length - 1) {
          this.processList.push({
            content: this.numMap[item.orderNum] + '级审批',
            icon: 'el-icon-user',
            ...item,
          })
        }
      })
      let row = list[list.length - 1]
      if (row.copyTo) {
        this.processList.push({
          icon: 'el-icon-position',
          content: '抄送人员',
          staffList:row.copyTo.split(',').map(item => {return {userName: item}}),
        })
      }
      console.log(this.processList, 'processList')
    },
  }
};
</script>
<style lang="scss" scoped>
.flowChart{
    height: 100%;
    .title{
      font-size: 18px;
      font-weight: 700;
      padding-bottom: 12px;
    }
    .title_item{
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 12px;
    }
    .title_item_user{
      padding: 7px 0;
      i{
        color: red;
      }
    }
    .approve_item{
      display: flex;
      .left_user{
        width: 360px;
      }
      .right_way{
        height: 100%;
        .radio_group{
          display: flex;
          flex-direction: column;
          .el-radio{
            padding: 7px 0;
          }
        }
      }
      .approve_user{
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 16px;
        margin: 0 5px 12px 0;
        .user_name{
          padding: 6px 0px;
          margin-right: 12px;
          background-color: #e1e3e8;
          border-radius: 5px;
          text-align: center;
          line-height: 1;
        }
        .el-icon-success{
          color: #67c23a;
        }
        .el-icon-error{
          color: #ffba00;
        }
        span{
          flex:1;
          padding: 0px 10px;
          &:last-child{
            flex:2;
          }
        }
      }
    }
  }
::v-deep .el-timeline-item__tail{
  left: 15px !important;
}
::v-deep .el-timeline-item__node--normal{
  // left: -6px;
  width: 32px;
  height: 32px;
  .el-icon-user{
    font-size: 20px;
  }
}
::v-deep .el-timeline-item__content{
  padding-left: 20px !important;
}

</style>

