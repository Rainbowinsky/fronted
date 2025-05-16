<template>
  <div class="app-container container-box">
    <div class="car-box">
      <div class="car-title">
        <div class="car-title-content">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/approve.png" alt="">
            </div>
            <span>我的审批</span>
          </div>
          <div class="num">{{ approveCount }}</div>
        </div>
        <div class="car-title-content">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/sq.png" alt="">
            </div>
            <span>我的申请</span>
          </div>
          <div class="num">{{ applicationCount }}</div>
        </div>
      </div>
      <div class="card-content">
        <div class="card-content-item">
          <el-card :body-style="{padding:'0 5px',height:'100%'}">
            <div class="card-content-item-box">
              <div class="item-title item-title-style">
                <div>我的审批</div>
                <el-button type="text" v-if="examinePages.total > 5" @click="handleClickMore(1)">更多</el-button>
              </div>
              <el-table
              :data="examineList"
              style="width: 100%"
              height="100%-42px"
              row-class-name="custom-row-class">
                <el-table-column type="index" label="序号" width="50"></el-table-column>
                <el-table-column
                v-for="item in columns"
                :key="item.prop"
                :show-overflow-tooltip="true"
                :prop="item.prop"
                :label="item.label"
                :width="item.width"
                >
                </el-table-column>
                <el-table-column label="操作" width="50">
                  <template slot-scope="{row}">
                    <el-button type="text" style="padding: 0;" @click="handleClick(row,'approve')">审批</el-button>
                  </template>
                </el-table-column>
                <template v-slot:empty>
                  <img src="../assets/images/empty.png" style="width: 120px;height: 120px;margin-top: 20px;" alt="">
                </template>
              </el-table>
            </div>
          </el-card>
        </div>
        <div class="card-content-item">
          <el-card :body-style="{padding:'0 5px',height:'100%'}">
            <div class="card-content-item-box">
              <div class="item-title item-title-style">
                <div>我的申请</div>
                <el-button type="text" v-if="carrierPages.total > 5" @click="handleClickMore(2)">更多</el-button>
              </div>
              <el-table :data="carrierAlarmList" height="100%-42px" style="width: 100%">
                <el-table-column type="index" label="序号" width="50"></el-table-column>
                <el-table-column
                v-for="item in columns"
                :key="item.prop"
                :show-overflow-tooltip="true"
                :prop="item.prop"
                :label="item.label"
                :width="item.width"
                >
                </el-table-column>
                <el-table-column label="操作" width="50">
                  <template slot-scope="{row}">
                    <el-button type="text" style="padding: 0;" @click="handleClick(row,'details')">详情</el-button>
                  </template>
                </el-table-column>
                <template v-slot:empty>
                  <img src="../assets/images/empty.png" style="width: 120px;height: 120px;margin-top: 20px;" alt="">
                </template>
              </el-table>
            </div>
          </el-card>
        </div>
      </div>
    </div>
    <div class="car-box">
      <div class="car-title">
        <div class="car-title-content borrow_bg">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/yq.png" alt="">
            </div>
            <span>我的超期告警</span>
          </div>
          <div class="num" :class="{ 'text_red': myAlarmCount > 0}">{{ myAlarmCount }}</div>
        </div>
        <div class="car-title-content borrow_bg">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/ch.png" alt="">
            </div>
            <span>他人借用催还</span>
          </div>
          <div class="num" :class="{ 'text_red': overdueAlarmCount > 0}">{{ overdueAlarmCount }}</div>
        </div>
      </div>
      <div class="card-content">
        <div class="card-content-item">
          <el-card :body-style="{padding:'0 5px',height:'100%'}">
            <div class="card-content-item-box">
              <div class="item-title item-title-style">
                <div>我的超期告警</div>
                <el-button type="text" v-if="myAlarmPages.total > 5" @click="handleClickMore(3)">更多</el-button>
              </div>
              <el-table :data="myAlarmList" style="width: 100%" height="100%-42px">
                <el-table-column type="index" label="序号" width="50"></el-table-column>
                <el-table-column
                v-for="item in carrierColumn"
                :show-overflow-tooltip="true"
                :key="item.prop"
                :prop="item.prop"
                :label="item.label"
                :width="item.width"
                >
                  <template slot-scope="{row}">
                    <div :style="{'color': item.prop == 'status'? 'red' : ''}">
                      {{ row[item.prop] }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="责任人" width="65px" prop="responsiblePerson"></el-table-column>
                <template v-slot:empty>
                  <img src="../assets/images/empty.png" style="width: 120px;height: 120px;margin-top: 20px;" alt="">
                </template>
              </el-table>
            </div>
          </el-card>
        </div>
        <div class="card-content-item">
          <el-card :body-style="{padding:'0 5px',height:'100%'}">
            <div class="card-content-item-box">
              <div class="item-title item-title-style">
                <div>他人借用催还</div>
                <el-button type="text" v-if="othersAlarmPages.total > 5" @click="handleClickMore(4)">更多</el-button>
              </div>
              <el-table :data="othersAlarmList" style="width: 100%" :height="'100%-42px'">
                <el-table-column type="index" label="序号"></el-table-column>
                <el-table-column
                :show-overflow-tooltip="true"
                v-for="item in carrierColumn"
                :key="item.prop"
                :prop="item.prop"
                :label="item.label"
                :width="item.width"
                >
                  <template slot-scope="{row}">
                    <div :style="{'color': item.prop == 'status'? 'red' : ''}">
                      {{ row[item.prop] }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="借用人" width="65px" prop="applicantNickName"></el-table-column>
                <el-table-column label="操作" width="50px">
                  <template slot-scope="{row}">
                    <el-button type="text" style="padding: 0;" @click="handledNotice(row)">{{ row.status == '已逾期' ? '催还' : '提醒' }}</el-button>
                  </template>
                </el-table-column>
                <template v-slot:empty>
                  <img src="../assets/images/empty.png" style="width: 120px;height: 120px;margin-top: 20px;" alt="">
                </template>
              </el-table>
            </div>
          </el-card>
        </div>
      </div>
    </div>
    <div class="car-box last-child">
      <div class="car-title">
        <div class="car-title-content carrier_bg">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/carrier_gj.png" alt="">
            </div>
            <span>载体告警</span>
          </div>
          <div class="num" :class="{'text_red':carrierAlarmCount > 0}">{{ carrierAlarmCount }}</div>
        </div>
        <div class="car-title-content carrier_bg">
          <div class="left_tit">
            <div class="img">
              <img src="../assets/images/equip_gj.png" alt="">
            </div>
            <span>设备告警</span>
          </div>
          <div class="num" :class="{'text_red':aeviceAlarmCount > 0}">{{ aeviceAlarmCount }}</div>
        </div>
      </div>
      <div class="card-content">
        <div class="card-content-item">
          <el-card :body-style="{ padding: '0 5px',height: 'calc(100% - 84px)'}">
            <div class="item-title-style" slot="header">设备统计</div>
            <barChart class="echarts-box" v-if="barData.length" :echartData="barData"/>
          </el-card>
        </div>
        <div class="card-content-item">
          <el-card :body-style="{ padding: '0 5px',height: 'calc(100% - 104px)'}">
            <div class="item-title-style" slot="header">载体统计</div>
            <div class="radio-box" style="padding: 30px 10px;">
              <el-radio-group v-model="radioType" @input="switchType" size="small">
                <el-radio-button label="carrier_type" >类型</el-radio-button>
                <el-radio-button label="secrecy_level" >密级</el-radio-button>
              </el-radio-group>
            </div>
            <peiEcharts class="echarts-box" v-if="peiData.length" :echartData="peiData"/>
          </el-card>
        </div>
      </div>
    </div>
    <el-dialog :title="title" :visible.sync="dialogVisible" width="width" :before-close="dialogBeforeClose">
      <el-table :header-cell-style="{textAlgin:'center'}" :data="dialogList" style="width: 100%">
        <el-table-column type="index" label="序号" width="50" align="center"></el-table-column>
        <el-table-column
        align="center"
        v-for="item in columns"
        :key="item.prop"
        :show-overflow-tooltip="true"
        :prop="item.prop"
        :label="item.label"
        >
        </el-table-column>
        <el-table-column label="操作" width="50">
          <template slot-scope="{row}">
            <el-button type="text" v-if="dialogType==1" style="padding: 0;" @click="handleClick(row,'approve')">审批</el-button>
            <el-button type="text" v-if="dialogType==2" style="padding: 0;"  @click="handleClick(row,'details')">详情</el-button>
            <el-button type="text" v-if="dialogType==4" style="padding: 0;" @click="handledNotice(row,'refresh')">{{ row.status == '已逾期' ? '催还' : '提醒' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="pages.total>0"
        :total="pages.total"
        :page.sync="pages.pagesNum"
        :limit.sync="pages.pagesSize"
        @pagination="getList"
      />
      <div slot="footer">
        <el-button @click="dialogBeforeClose()">关 闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getExamineCount, getDeviceAlarmCount, getOtherOverdueAlarmCount, getOverdueAlarmCount, getExamineList, getoverdueAlarmList, getOtherOverdueAlarmList, getCarrierChart, getDeviceAlarmChart,getCarrierAlarmCount, getApplicationList, getApplicationCount,postNotice} from "@/api/home/index"
import PeiEcharts from "../components/Echarts/PeiEcharts.vue";
import BarChart from "../components/Echarts/BarChart.vue";
export default {
  name: "Index",
  data() {
    return {
      isFirstEnter:true,
      title:'',
      dialogVisible: false,
      dialogType:1,
      radioType:'carrier_type',
      approveCount:0, //我的审批
      aeviceAlarmCount: 0, //设备报警
      overdueAlarmCount: 0, //他人借用催还
      myAlarmCount: 0, //我的逾期
      applicationCount: 0,
      carrierAlarmCount:0,
      examineList: [],
      examinePages: {
        total: 0,
        pageSize: 5,
        pageNum: 1
      },
      myAlarmList: [],
      myAlarmPages: {
        total: 0,
        pageSize: 5,
        pageNum: 1
      },
      othersAlarmList:[],
      othersAlarmPages: {
        total: 0,
        pageSize: 5,
        pageNum: 1
      },
      dialogList:[],
      pages: {
        total: 0,
        pagesSize: 10,
        pagesNum: 1
      },
      carrierAlarmList: [],
      carrierPages: {
        pageNum: 1,
        pageSize: 5,
        total: 0
      },
      columns: [
        {label: "类型", prop: "type",width: 90},
        {label: "消息内容", prop: "context",width: 140},
        {label: "申请人", prop: "applyUserName",width: 90},
        {label: "更新时间", prop: "updateTime"},
      ],
      carrierColumn:[
        {label: "载体名称", prop: "name"},
        {label: "载体编码", prop: "number"},
        {label: "状态", prop: "status",width: 60},
        {label: "更新时间", prop: "updateTime",width: 150},
      ],
      peiData:[],
      barData:[]
    };
  },
  components: {
    PeiEcharts,
    BarChart
  },
  activated() {
    // 处理第一次进入页面都会请求的问题
    if (this.isFirstEnter) {
      this.isFirstEnter = false;
    } else {
      this.getData()
    }
  },
  created() {
    this.isFirstEnter = true
    this.getData()
  },
  methods: {
    getData() {
      this.getExamineCount()
      this.getExamineList()
      this.getDeviceAlarmCount()
      this.getoverdueAlarmList()
      this.getOtherOverdueAlarmList()
      this.getCarrierChart()
      this.getDeviceAlarmChart()
      this.getCarrierAlarmCount()
      this.getApplicationList()
      this.getApplicationCount()
      this.getOverdueAlarmCount()
      this.getOtherOverdueAlarmCount()
    },
    // 我的审批数
    async getExamineCount() {
      let res = await getExamineCount()
      if (res.code === 200) {
        this.approveCount = res.data || 0
      }
    },
    // 我的审批列表
    async getExamineList(type) {
      // 区分
      let { pageSize, pageNum } = this.examinePages
      let { pagesSize, pagesNum } = this.pages
      let params = {
        pageSize:type? pagesSize : pageSize,
        pageNum:type? pagesNum : pageNum
      }
      let res = await getExamineList(params)
      if (res.code === 200) {
        if (type) {
          this.dialogList = res.rows || []
          this.pages.total = res.total
        } else {
          this.examineList = res.rows || []
          this.examinePages.total = res.total
        }
      }
    },
    // 设备告警数
    async getDeviceAlarmCount() {
      let res = await getDeviceAlarmCount()
      if (res.code === 200) {
        this.aeviceAlarmCount = res.data || 0
      }
    },
    async getOtherOverdueAlarmCount() {
      let res = await getOtherOverdueAlarmCount()
      if (res.code === 200) {
        this.overdueAlarmCount = res.data || 0
      }
    },
    // 他人借用催还列表
    async getOtherOverdueAlarmList(type) {
      let { pageSize, pageNum } = this.othersAlarmPages
      let { pagesSize, pagesNum } = this.pages
      let params = {
        pageSize:type? pagesSize : pageSize,
        pageNum:type? pagesNum : pageNum
      }
      let res = await getOtherOverdueAlarmList(params)
      if (res.code === 200) {
        if (type) {
          this.dialogList = res.rows || []
          this.pages.total = res.total
        } else {
          this.othersAlarmList = res.rows || []
          this.othersAlarmPages.total = res.total
        }
      }
    },
    async getOverdueAlarmCount() {
      let res = await getOverdueAlarmCount()
      if (res.code === 200) {
        this.myAlarmCount = res.data || 0
      }
    },
    async getoverdueAlarmList(type) {
      let { pageSize, pageNum } = this.myAlarmPages
      let { pagesSize, pagesNum } = this.pages
      let params = {
        pageSize:type? pagesSize : pageSize,
        pageNum:type? pagesNum : pageNum
      }
      let res = await getoverdueAlarmList(params)
      if (res.code === 200) {
        if (type) {
          this.dialogList = res.rows || []
          this.pages.total = res.total
        } else {
          this.myAlarmList = res.rows || []
          this.myAlarmPages.total = res.total
        }
      }
    },
    // 载体告警数
    async getCarrierAlarmCount(){
      let res = await getCarrierAlarmCount()
      if (res.code === 200) {
        this.carrierAlarmCount = res.data || 0
      }
    },
    // 我的申请列表
    async getApplicationList(type) {
      let { pageSize, pageNum } = this.carrierPages
      let { pagesSize, pagesNum } = this.pages
      let params = {
        pageSize:type? pagesSize : pageSize,
        pageNum:type? pagesNum : pageNum
      }
      let res = await getApplicationList(params)
      if (res.code === 200) {
        if (type) {
          this.dialogList = res.rows || []
          this.pages.total = res.total
        } else {
          this.carrierAlarmList = res.rows || []
          this.carrierPages.total = res.total
        }
      }
    },
    // 我的申请数
    async getApplicationCount(){
      let res = await getApplicationCount()
      if (res.code === 200) {
        this.applicationCount = res.data || 0
      }
    },
    getList() {
      this.handleClickMore(this.dialogType)
    },
    handleClickMore(type) {
      this.dialogType = type
      switch (type) {
        case 1:
          this.title = '我的审批列表'
          this.getExamineList(type)
          break;
        case 2:
          this.title = '我的申请列表'
          this.getApplicationList(type)
          break;
        case 3:
          this.title = '我的超期告警列表'
          this.getoverdueAlarmList(type)
          break;
        case 4:
          this.title = '他人借用催还'
          this.getOtherOverdueAlarmList()
          break;
      }
      this.dialogVisible = true
    },
    switchType() {
      this.getCarrierChart()
    },
    // 饼图
    async getCarrierChart() {
      // secrecy_level
      this.peiData = []
      let res = await getCarrierChart({type:this.radioType})
      if (res.code === 200) {
        for (let key in res.data) {
          this.peiData.push({
            name: key,
            value: res.data[key]
          })
        }
      }
    },
    // 柱状图
    async getDeviceAlarmChart() {
      this.barData = []
      let res = await getDeviceAlarmChart()
      if (res.code === 200) {
        res.data.forEach(item => {
          this.barData.push({
            name: item.name,
            on: item['连接'],
            off: item['断开'],
          })
        })
      }
    },
    dialogBeforeClose() {
      this.dialogVisible = false
      this.pages = {
        pagesNum: 1,
        pagesSize: 10,
        total:0,
      }
    },
    // 催还
    async handledNotice(row,type) {
      let params = {
        noticeTitle: row.status == '已逾期' ? '借用已逾期' : '借用即将逾期',
        noticeType: 1,//通知
        noticeContent: `${row.name}借用${row.status}`,
        status: 0, // 正常
        noticeBy:row.applicantName,
      }
      let res = await postNotice(params)
      if (res.code === 200) {
        this.$message.success(`${row.status == '已逾期' ? '已催还' : '已提醒'}`)
        this.getOtherOverdueAlarmList(type)
      }
    },
    handleClick(row, type) {
      let routers = [
        { name: '载体登记', path: '/checkinApprove/approve',rt:'CarrierapplyDateils' },
        { name: '载体借阅', path: '/borrowApprove/approve',rt:'BorrowDateils' },
        { name: '载体分发', path: '/distributeApprove/approve',rt:'DistributeDateils' },
        { name: '载体出入', path: '/inoutApprove/approve',rt:'InoutDateils' },
        { name: '载体销毁', path: '/destructionApprove/approve',rt:'DestructionDateils' },
        { name: '载体收缴', path: '/collectionApprove/approve',rt:'CollectionapplyDateils' },
      ]
      switch (type) {
        case 'approve':
          this.dialogBeforeClose()
          let item = routers.find(item => item.name == row.type)
          this.$router.push({
            path: item.path,
            query: {
              id: row.id,
              viewType: 'edit'
            }
          })
          break;
        case 'details':
          this.dialogBeforeClose()
          let rts = routers.find(item => item.name == row.type)
          this.$router.push({
            name: rts.rt,
            query: {
              id: row.id,
            }
          })
          break;
        default:
          break;
      }
    },
  }
};
</script>

<style scoped lang="scss">
.container-box {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: calc(100vh - 84px);
  .car-box {
    flex: 1;
    display: flex;
    flex-direction: column;
    height:100%;
    margin-right: 20px;
    .car-title{
      width: 100%;
      height: 100px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      .car-title-content{
        width: 47%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 10px;
        font-size: 18px;
        font-weight: 700;
        color: #304055;
        background-color: #add2ff;
        .left_tit{
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-right: 30px;
          .img, img{
            width: 35px;
            height: 40px;
          }
        }
        .num{
          font-size: 42px;
        }
        .text_red{
          color: red;
        }
      }
      .borrow_bg{
        color: #ffff;
        background-color: #858fc6;
      }
      .carrier_bg{
        color: #ffff;
        background-color: #304156;
      }
    }
    .card-content{
      display: flex;
      height: calc(100% - 100px);
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      .card-content-item{
        // flex: 1;
        height: 49%;
        .card-content-item-box{
          height: 100%;
          display: flex;
          flex-direction: column;
          .item-title{
            width: 100%;
            height: 42px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 12px;
            border-bottom: 1px solid #e6e6e6;
          }
        }
        .echarts-box{
          height: 100%;
        }
      }
    }
  }
  .last-child{
    margin-right: 0;
  }
}
.radio-box{
  height: 20px;
  display: flex;
  align-items: center;
}
.el-card {
  color: #4a5562;
  height: 100%;
}
.item-title-style {
  color: #444;
  font-weight: bold;
}
</style>

