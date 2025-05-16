<template>
  <div class="lineChart"></div>
</template>
<script>
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
export default {
  props:['echartData'],
  data() {
    return {
      legend: [
        '在线摄像头',
        '离线摄像头',
        '告警摄像头',
        '在线通道门',
        '离线通道门',
        '告警通道门',
        '在线在位柜',
        '离线在位柜',
        '告警在位柜',
      ],
    };
  },
  methods: {
    setChart() {
      // let echartData = this.echartData[0];
      this.chart = echarts.init(this.$el, 'macarons')
      let seriesData = this.processingData()
      let WaterTrendOption = {
        tooltip: {
          trigger: 'axis',
          // formatter: (params) => {
          //   return `${params[0].dataIndex+1}点 <br/>借阅数量：${params[0].data} <br/>归还数量：${params[1].data} <br/>逾期数量：${params[2].data}`
          // }
        },
        grid: {
          top: "15%",
          left: "5%",
          right: "5%",
          bottom: '5%',
          containLabel: true
        },
        legend: {
          data: this.legend,
          top: '5%',
          itemGap: 20,
          itemWidth: 45,
          itemHeight: 10,
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.echartData.map(val=> val.times),
          axisLine:{    
            show: true, //隐藏x轴线 
            lineStyle: {
              color: "#83858d", //X轴颜色
            },
          },
          
          axisLabel:{
            // formatter: (value) => {
            //   console.log(value,'value')
            //   return value.substring(value.indexOf('-') + 1,value.length) + '月'
            // },
            textStyle: {
              color: "#97989e", //X轴字体颜色
              fontSize: 14,
            },
          },
        },
        yAxis: {
          type: 'value',
          axisTick:{
            show:false // 不显示坐标轴刻度线
          },
          axisLine: {
            show: false, // 不显示坐标轴线
          },
          axisLabel: {
            show: true, // 不显示坐标轴上的文字
            color:'#97989e',
          },
          //  splitLine: {           //分割线
          //   show: true,     //控制分割线是否显示
          //   lineStyle:{       //分割线的样式
          //     color: '#e8edf5',
          //     width: 0.5,
          //     type: 'dashed'
          //   }
          // },
          // splitLine:{
          //   show:false // 不显示网格线
          // },
        },
        series: seriesData,
      };
      // this.chart.clear();
      this.chart.setOption(WaterTrendOption);
      window.addEventListener("resize", () => {
        this.chart.resize();
      });
    },
    processingData() {
      let colors =["#3eaaca", "#0840c4", "#e4c190"]
      let tempData = []
      // 这里位置调整lenged的名称位置也要调整
      let sxtOnlineNum = this.echartData.map(val=> val.sxtOnlineNum);
      let sxtOfflineNum = this.echartData.map(val=> val.sxtOfflineNum);
      let sxtAlarmNum = this.echartData.map(val=> val.sxtAlarmNum);
      let tdmOnlineNum = this.echartData.map(val=> val.tdmOnlineNum);
      let tdmOfflineNum = this.echartData.map(val=> val.tdmOfflineNum);
      let tdmAlarmNum = this.echartData.map(val => val.tdmAlarmNum);
      let zwgOnlineNum = this.echartData.map(val => val.zwgOnlineNum);
      let zwgOfflineNum = this.echartData.map(val=> val.zwgOfflineNum);
      let zwgAlarmNum = this.echartData.map(val=> val.zwgAlarmNum);
      // data3
      let data = [
        sxtOnlineNum,
        sxtOfflineNum,
        sxtAlarmNum,
        tdmOnlineNum,
        tdmOfflineNum,
        tdmAlarmNum,
        zwgOnlineNum,
        zwgOfflineNum,
        zwgAlarmNum
      ]
      for (let i = 0; i < data.length; i++) {
        tempData.push({
          data: data[i],
          name: this.legend[i],
          type: 'line',
          smooth: true,
          symbol: 'none',
          itemStyle: {
            normal: {
              label : {
                show: false, // 在折线拐点上显示数据
                fontSize:14
              },
              color: colors[i], //改变折线点的颜色
              lineStyle: {
                color: colors[i], //改变折线颜色
              },
            },
          },
          // areaStyle: {
          //     normal: {
          //     color: new echarts.graphic.LinearGradient(
          //       0,
          //       0,
          //       0,
          //       1,
          //       [
          //         {
          //           offset: 0,
          //           color: colors[i],
          //         },
          //         {
          //           offset: 0.5,
          //           color: bgcolors[i],
          //         },
          //         {
          //           offset: 1,
          //           color: bgcolors1[i],
          //         }
          //       ],
          //       false
          //     )
          //   }
          // },
        })
      }
      return tempData
    },
  },
  beforeDestroy() {
    window.removeEventListener("resize", () => {
      this.chart = null;
    })
  },
  watch: {
    echartData (newVal, oldVal) {
      if (newVal) {
        this.setChart();
      }
    },
  },
  mounted() {
    // this.setChart();
  },
};
</script>
<style scoped>
.lineChart {
  width: 100%;
  height: 100%;
}
</style>