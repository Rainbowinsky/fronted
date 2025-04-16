<template>
  <div class="screen-container">
    <div class="container-top">
      <div @click="goBack" class="back">返回</div>
    </div>
    <div class="content-box">
      <div class="left-shadow sidebar">
        <div class="card">
          <div class="card-title">借阅归还</div>
          <div class="echart-box">
            <lineChart v-if="borrowList.length" :echartData="borrowList" />
          </div>
        </div>
        <div class="card">
          <div class="card-title">携带外出</div>
          <div class="echart-box">
            <barChart v-if="inOutData.length" :echartData="inOutData" />
          </div>
        </div>
      </div>
      <div class="content-shadow">
        <!-- <p class="go-back">返回上一级</p> -->
        <div class="card-box">
          <div class="card-number">
            <div>
              <span>{{ carrierData.dengjiTotal }}</span>
              <span>登记总数（个）</span>
            </div>
          </div>
          <div class="card-number">
            <div>
              <span>{{ carrierData.zaiweiNum }}</span>
              <span>在位总数（个）</span>
            </div>
          </div>
          <div class="card-number">
            <div>
              <span>{{ carrierData.waichuNum }}</span>
              <span>离位总数（个）</span>
            </div>
          </div>
          <div class="card-number">
            <div>
              <span>{{ carrierData.xiaohuiNum }}</span>
              <span>销毁数量（个）</span>
            </div>
          </div>
          <div class="card-number">
            <div>
              <span>{{ carrierData.shoujiaoNum }}</span>
              <span>收缴数量（个）</span>
            </div>
          </div>
          <div class="card-number">
            <div>
              <span>{{ carrierData.yichangNum }}</span>
              <span>异常数量（个）</span>
            </div>
          </div>
        </div>
        <div class="card-exhibit">
          <div class="card-bg">
            <div class="exhibit-left">
              <div class="exhibit-top">
                <div class="top">
                  <img src="../../assets/images/tdm.png" alt="">
                </div>
                <div class="bom bom1">
                  <div class="name">通道门</div>
                  <div class="num">
                    <span>总数：{{ tdm.deviceTotal }}</span>
                    <span>在线：{{ tdm.onlineNum }}</span>
                    <span>离线：{{ tdm.offlineNum }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="exhibit-right">
              <div class="exhibit-top">
                <div class="top">
                  <img src="../../assets/images/sxt.png" alt="">
                </div>
                <div class="bom bom2">
                  <div class="name">摄像头</div>
                  <div class="num">
                    <span>总数：{{ sxt.deviceTotal }}</span>
                    <span>在线：{{ sxt.onlineNum }}</span>
                    <span>离线：{{ sxt.offlineNum }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="exhibit-bom">
              <div class="exhibit-top">
                <div class="top">
                  <img src="../../assets/images/gz.png" alt="">
                </div>
                <div class="bom bom3">
                  <div class="name">在位柜</div>
                  <div class="num">
                    <span>总数：{{ zwg.deviceTotal }}</span>
                    <span>在线：{{ zwg.onlineNum }}</span>
                    <span>离线：{{ zwg.offlineNum }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="right-shadow sidebar">
        <div class="right-tag">
          <div class="tag"
            :style="{ background: carrierAlarmCount > 0 ? 'url(' + backgroundImageUrl + ') no-repeat 0/100% 100%' : '' }">
            <div>
              <span>{{ carrierAlarmCount }}</span>
              <span>载体告警</span>
            </div>
          </div>
          <div class="tag"
            :style="{ background: aeviceAlarmCount > 0 ? 'url(' + backgroundImageUrl + ') no-repeat 0/100% 100%' : '' }">
            <div>
              <span>{{ aeviceAlarmCount }}</span>
              <span>设备告警</span>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-title">载体统计</div>
          <div class="echart-box">
            <div class="radio-box">
              <el-radio-group v-model="radioType" @input="switchType" size="small">
                <el-radio-button label="carrier_type">类型</el-radio-button>
                <el-radio-button label="secrecy_level">密级</el-radio-button>
              </el-radio-group>
            </div>
            <!-- <pieChart v-if="carrierTypeData.length" :echartData="carrierTypeData"/> -->
            <peiEcharts class="echarts-box" v-if="peiData.length" :echartData="peiData" />
          </div>
        </div>
        <div class="card">
          <div class="card-title">设备统计</div>
          <div class="echart-box">
            <pieChart v-if="deviceTypeDateilData.length" :echartData="deviceTypeDateilData" />
          </div>
        </div>
      </div>
    </div>
  </div>

</template>
<script>
import { getStatisticsAlarm, getStatisticsBorrow, getStatisticsCarrier, getStatisticsCarrierType, getStatisticsDeviceType, getStatisticsDeviceTypeDateil, getStatisticsInOut } from "@/api/screen/index"
import { postStatisticsBorrow } from "@/api/dataAnalysis/index"
import { getDeviceAlarmCount, getCarrierAlarmCount, getCarrierChart } from "@/api/home/index"
import PeiEcharts from "../../components/Echarts/PeiEchartsTwo.vue";
import lineChart from "./components/Linechart"
import pieChart from "./components/Piecharts"
import barChart from "./components/BarChart"
import gj_red from "@/assets/images/gj_red.png"
import { mapState } from 'vuex';
export default {
  name: 'Screen',
  data() {
    return {
      backgroundImageUrl: require('@/assets/images/gj_red.png'),
      alarmData: {},
      borrowData: {},
      borrowList: [],
      carrierData: {},
      carrierTypeData: [],
      deviceTypeData: {},
      deviceTypeDateilData: [],
      aeviceAlarmCount: 0,
      carrierAlarmCount: 0,
      inOutData: [],
      peiData: [],
      tdm: {},
      sxt: {},
      zwg: {},
      radioType: 'carrier_type',
    }
  },
  created() {
    // this.getAlarm()
    this.getBorrow()
    this.getCarrier()
    this.getCarrierType()
    // this.getDeviceType()
    this.getDeviceTypeDateil()
    this.getInOut()
    this.getCarrierAlarmCount()
    this.getDeviceAlarmCount()
    this.getCarrierChart()
  },
  components: {
    lineChart,
    pieChart,
    barChart,
    PeiEcharts,
  },
  computed: {
    ...mapState({
      msgNum: state => state.user.msgNum,
    })
  },
  watch: {
    'msgNum': {
      handler(oldVal, newVal) {
        // this.getAlarm()
        this.getCarrierAlarmCount()
        this.getDeviceAlarmCount()

      },
      deep: true
    }
  },
  methods: {

    bgColors() {
      if (this.alarmData.carrierNum < 1) return
      let styles = {
        'background': 'url(/assets/images/gj_red.png)'
      }
      return styles
    },
    goBack() {
      this.$router.go(-1)
    },

    // 载体告警数
    async getCarrierAlarmCount() {
      let res = await getCarrierAlarmCount()
      if (res.code == 200) {
        this.carrierAlarmCount = res.data || 0
      }
    },
    // 设备告警数
    async getDeviceAlarmCount() {
      let res = await getDeviceAlarmCount()
      if (res.code == 200) {
        this.aeviceAlarmCount = res.data || 0
      }
    },
    // async getAlarm() {
    //   let res = await getStatisticsAlarm()
    //   if (res.code == 200) {
    //     this.alarmData = res.data
    //   }
    // },
    async getBorrow() {
      let res = await postStatisticsBorrow({ ...this.getNextDate(), timeType: 3 })
      if (res.code == 200) {
        this.borrowList = res.data || []
      }
    },
    getNextDate() {
      // 获取当前时间
      let currentDate = new Date();
      // 获取前30天的日期
      let pastDate = new Date();
      pastDate.setDate(currentDate.getDate() - 7);
      // 格式化日期为 YYYY-MM-DD 格式
      let endTime = currentDate.toISOString().split('T')[0];
      let startTime = pastDate.toISOString().split('T')[0];
      return { startTime, endTime }
    },
    async getCarrier() {
      let res = await getStatisticsCarrier()
      if (res.code == 200) {
        this.carrierData = res.data
      }
    },
    async getCarrierType() {
      let res = await getStatisticsCarrierType()
      if (res.code == 200) {

        let list = res.data.map(e => {
          return {
            name: e.carrierTypeName,
            value: e.carrierNum
          }
        })
        console.log(list);
        this.carrierTypeData = []
        this.carrierTypeData = this.carrierTypeData.concat(list)

        //   this.carrierTypeData = res.data.map(e => {
        //     return {
        //       name: e.carrierTypeName,
        //       value: e.carrierNum
        //     }
        //   })
      }
    },
    async getDeviceType() {
      let res = await getStatisticsDeviceType()
      if (res.code == 200) {
        this.deviceTypeData = res.data
      }
    },
    async getDeviceTypeDateil() {
      let res = await getStatisticsDeviceTypeDateil()
      if (res.code == 200) {
        this.deviceTypeDateilData = res.data.map(e => {
          return {
            name: e.deviceTypeName,
            value: e.deviceTotal
          }
        })
        this.tdm = res.data.find(e => e.deviceTypeName == '通道门') || {}
        this.sxt = res.data.find(e => e.deviceTypeName == '摄像头') || {}
        this.zwg = res.data.find(e => e.deviceTypeName == '在位柜') || {}
      }
    },
    async getInOut() {
      let res = await getStatisticsInOut({ ...this.getNextDate(), timeType: 3 })
      if (res.code == 200) {
        this.inOutData = res.data
      }
    },
    switchType() {
      this.getCarrierChart()
    },
    async getCarrierChart() {
      // secrecy_level
      this.peiData = []
      let res = await getCarrierChart({ type: this.radioType })
      if (res.code === 200) {
        for (let key in res.data) {
          this.peiData.push({
            name: key,
            value: res.data[key]
          })
        }
      }
    },
  }
}
</script>
<style lang="scss" scoped>
$textCol: linear-gradient(to bottom, #e0f0fe, #80ceff);

.screen-container {
  border: 0;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
}

.screen-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: url("~@/assets/images/bg.png") 0 0/100% 100%;

  .container-top {
    position: relative;
    width: 100%;
    height: 10%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30px;
    color: #ffff;
    background: url("~@/assets/images/title.png") 0 0/100% 100%;

    .back {
      position: absolute;
      left: 2%;
      bottom: 40%;
      cursor: pointer;
    }
  }

  .content-box {
    width: 100%;
    display: flex;
    flex: 1;
    padding: 7px 15px;
  }

  .sidebar {
    width: 25%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .card {
      width: 100%;
      background: url("~@/assets/images/left_bg.png") 0 0/100% 100%;

      .card-title {
        height: 15%;
        display: flex;
        align-items: center;
        padding-left: 8%;
        font-size: 22px;
        color: #ffff;
        font-weight: bold;
        background: $textCol;
        -webkit-background-clip: text;
        color: transparent;
      }

      .echart-box {
        width: 100%;
        height: 85%;
        position: relative;

        ::v-deep .el-radio-button__inner {
          width: 60px;
          height: 20px;
          line-height: 5px;
          font-size: 12px;
          color:rgba(255,255,255,0.6);
          background-color: transparent;
          border-radius: 2px;
          border-width: 1px;
          border-color: rgba(255,255,255,0.6);
        }

        ::v-deep .el-radio-button__orig-radio:checked + .el-radio-button__inner {
          color: #80ceff;
          font-weight: 500;
          height: 22px;
          background-color: transparent;
          border-width:1px;
          border-color: #80ceff;
        }


        .radio-box {
          position: absolute;
          z-index: 999;
          top: 20px;
          right: 20px;
        }
      }
    }
  }

  .left-shadow {
    .card {
      height: 49%;
    }
  }

  .content-shadow {
    position: relative;
    width: 50%;
    height: 100%;
    display: flex;
    flex-direction: column;

    .card-box {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-around;

      .card-number {
        width: 28%;
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        background: url("~@/assets/images/c_bg.png") 0 0/100% 100%;
        margin-top: .75rem;

        div:nth-child(n+1) {
          width: 60%;
          display: flex;
          flex-direction: column;
          text-align: start;
          padding-left: 1.5625rem;
          background: $textCol;
          -webkit-background-clip: text;
          font-weight: 700;
          color: transparent;

          span:nth-child(1) {
            font-size: 1.25rem;
          }

          span:nth-child(2) {
            font-size: .75rem;
          }
        }
      }
    }

    .card-exhibit {
      position: absolute;
      top: 7%;
      left: 0;
      width: 100%;
      height: 100%;
      // no-repeat 50% 62%/90%
      // background: url("~@/assets/images/content_bg.png") 0 0/100% 100%;
      background: url("~@/assets/images/content_bg.png") no-repeat 60%/95%;

      .exhibit-top:hover {
        transform: scale(1.2);
        /* 鼠标悬停时放大到1.5倍 */
      }

      .exhibit-top {
        transition: transform 0.3s ease;
        /* 1秒的过渡时间，平滑的过渡效果 */
        position: relative;
        width: 100%;
        height: 100%;

        .bom {
          width: 21.25rem;
          height: 9.375rem;
        }

        .bom1 {
          //position: absolute;
          position: relative;
          bottom: 8%;
          left: -90%;
          background: url("~@/assets/images/se_bt.png") 0 0/100% 100%;
        }

        .bom2 {
          //position: absolute;
          position: relative;
          bottom: -12%;
          left: -190%;
          background: url("~@/assets/images/se_bt.png") 0 0/100% 100%;
        }

        .bom3 {
          //position: absolute;
          position: relative;
          bottom: 18%;
          left: -18%;
          background: url("~@/assets/images/se_bt.png") 0 0/100% 100%;
        }

        .name {
          position: absolute;
          left: 33%;
          top: 25%;
          color: #ffff;
        }

        .num {
          position: absolute;
          display: flex;
          flex-direction: column;
          left: 33%;
          bottom: 1%;
          background: $textCol;
          -webkit-background-clip: text;
          font-size: .75rem;
          font-weight: 700;
          color: transparent;

          span {
            margin-bottom: .3125rem;
          }
        }
      }

      .card-bg {
        width: 100%;
        height: 100%;
        position: relative;
      }

      .exhibit-left {
        position: absolute;
        left: 13%;
        top: 30%;
        width: 10%;
        height: 120px;
        // background: url("~@/assets/images/tdm.png") 0 0/100% 100%;
      }

      .exhibit-right {
        position: absolute;
        right: 13%;
        top: 32%;
        width: 3.75rem;
        height: 72px;
        /* 应用动画到目标元素 */
        // animation: bounce 2s infinite;
        // background: url("~@/assets/images/sxt.png") 0 0/100% 100%;

      }

      .exhibit-bom {
        position: absolute;
        left: 40%;
        bottom: 23%;
        width: 230px;
        height: 220px;
        // background-color: red;
      }

      img {
        width: 100%;
        height: 100%;
      }
    }
  }
}

.right-shadow {
  .right-tag {
    height: 8%;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .tag {
      flex: 1;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("~@/assets/images/gj_bj.png") 0 0/100% 100%;

      span {
        font-size: 22px;
        font-weight: 700;
        background: $textCol;
        -webkit-background-clip: text;
        color: transparent;
        margin-left: 10px;
      }
    }
  }

  .card {
    height: 44%;
  }
}

/* 定义下跳动画 */
@keyframes bounce {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(7px);
  }
}
</style>
