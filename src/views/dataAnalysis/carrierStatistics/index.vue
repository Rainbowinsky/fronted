<template>
  <div class="app-container">
    <el-form :model="queryForm" ref="queryForm" size="small" :inline="true"  label-width="68px">
      <el-form-item label="统计纬度" prop="timeType">
        <el-select v-model="queryForm.timeType">
          <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="时间范围" prop="date">
        <el-date-picker
          v-model="queryForm.date"
          type="daterange"
          range-separator="至"
          format="yyyy-MM-dd"
          value-format="yyyy-MM-dd"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="echart-container">
      <div class="echart-box">
        <lineEcharts :echartData="echartData"/>
      </div>
    </div>
  </div>
</template>

<script>
import { postCarrierStatistics } from "@/api/dataAnalysis/index"
import LineEcharts from "./lineEcharts"
export default {
  name: "CarrierStatistics",
  data() {
    return {
      queryForm: {
        timeType:3,
        date:[],
      },
      echartData:[],
      options: [
        { label: '日', value: 3 },
        { label: '月', value: 2 },
        { label: '年', value: 1 },
      ]
    };
  },
  components: {
    LineEcharts
  },
  mounted() {
    this.setDate()
    this.getCarrierStatistics()
  },
  methods: {
    setDate() {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      let currStart = this.dateFormat(start)
      let currEnd = this.dateFormat(end)
      this.queryForm.date = [currStart, currEnd]
    },
    dateFormat(dateStr) {
      // 获取年、月和日
      const year = dateStr.getFullYear();
      const month = String(dateStr.getMonth() + 1).padStart(2, '0'); // 月份从0开始，所以需要加1
      const day = String(dateStr.getDate()).padStart(2, '0');
      // 拼接成 yyyy-MM-dd 格式的字符串
      return `${year}-${month}-${day}`;
    },
    async getCarrierStatistics() {
      let params = {
        timeType: this.queryForm.timeType,
        startTime: this.queryForm.date && this.queryForm.date.length? this.queryForm.date[0] : '',
        endTime: this.queryForm.date && this.queryForm.date.length? this.queryForm.date[1] : '',
      }
      let res = await postCarrierStatistics(params)

      // for (let i = 0; i < 15; i++) {
      //   this.echartData.push({
      //     dengjiTotal:Math.random()*100,
      //     caogaoNum:Math.random()*100,
      //     zaiweiNum:Math.random()*100,
      //     jieyueNum:Math.random()*100,
      //     fenfaNum:Math.random()*100,
      //     waichuNum: Math.random() * 100,
      //     shoujiaoNum: Math.random() * 100,
      //     yunshuNum:Math.random()*100,
      //     daixiaohuiNum:Math.random()*100,
      //     xiaohuiNum:Math.random()*100,
      //     weibaoNum: Math.random() * 100,
      //     times: '2022' + i
      //   })
      // }
      this.echartData = res.data || []
    },
    handleQuery() {
      this.getCarrierStatistics()
    },
    resetQuery() {
      this.queryForm = {
        timeType:1,
        date:[],
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.echart-container{
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}
.echart-box{
  width: 80%;
  height: 650px;
}
</style>
