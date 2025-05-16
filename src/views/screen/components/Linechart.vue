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
        '借阅数量',
        '归还数量',
        '逾期数量',
      ]
    };
  },
  methods: {
    setChart() {
      // let echartData = this.echartData[0];
      this.chart = echarts.init(this.$el, 'macarons')
      let seriesData = this.processingData()
      let WaterTrendOption = {
        title: {
          text: '近7天数据', // 主标题文本
          left: '5%',
          top: '3%', // 标题水平位置
          textStyle: { // 主标题样式
            color: '#aedefe',
            fontSize: 16,
          }
        },
        tooltip: {
          trigger: 'axis',
          // formatter: (params) => {
          //   return `${params[0].dataIndex+1}点 <br/>借阅数量：${params[0].data} <br/>归还数量：${params[1].data} <br/>逾期数量：${params[2].data}`
          // }
        },
        grid: {
          top: "20%",
          left: "5%",
          right: "5%",
          bottom: '5%',
          containLabel: true
        },
        toolbox: {
          show: true,
          top: '10%',
          feature: {
            magicType: {
                type: ['line', 'bar']
            },  //切换为折线图，切换为柱状图
          }
        },
        legend: {
          data: this.legend,
          icon: 'rect',
          top: '12%',
          itemGap: 20,
          itemWidth: 30,
          itemHeight: 10,
          textStyle: {
            fontSize: 12,
            color: "#fff",
          },
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.echartData.map(val=> val.times),
          axisLine:{    
            show:false, //隐藏x轴线 
          },
          splitArea: {
            show: true,
            areaStyle: {
              color:["rgba(15, 35, 58,0.8)","rgba(15, 30, 46,0.8)","rgba(15, 35, 58,0.8)",],
            }
          },
          textStyle: {
            color: "#CCD7E0", //X轴字体颜色
            fontSize: 14,
          },
          axisLabel:{
            // formatter: (value) => {
            //   console.log(value,'value')
            //   return value.substring(value.indexOf('-') + 1,value.length) + '月'
            // },
          }
        },
        yAxis: {
          type: 'value',
          axisTick:{
            show:false // 不显示坐标轴刻度线
          },
          axisLine: {
            show: false, // 不显示坐标轴线
          },
          // axisLabel: {
          //   show: false, // 不显示坐标轴上的文字
          // },
          splitArea: {
            show:false, // 不显示网格区域
          },
          splitLine: {           //分割线
            show: true,     //控制分割线是否显示
            lineStyle:{       //分割线的样式
              color: '#1d3950',
              width: 0.5,
              type: 'dashed'
            }
          },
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
      let bgcolors = ["rgba(62, 170, 202,0.5)", "rgba(8, 64, 196,0.5)", "rgba(228, 193, 144,0.5)"]
      let bgcolors1 =["rgba(62, 170, 202,0.2)", "rgba(8, 64, 196,0.2)", "rgba(228, 193, 144,0.2)"]
      let tempData = []
      // 这里位置调整lenged的名称位置也要调整
      let data1 = this.echartData.map(val=> val.borrowNum);
      let data2 = this.echartData.map(val=> val.revertNum);
      let data3 = this.echartData.map(val => val.overdueNum);
      let data = [data1, data2, data3]
      for (let i = 0; i < data.length; i++) {
        tempData.push({
          data: data[i],
          name: this.legend[i],
          type: 'line',
          smooth: true,
          symbol: 'none',
          itemStyle: {
            color: colors[i], //改变折线点的颜色
          },
          label : {
            show: false, // 在折线拐点上显示数据
            fontSize:14
          },
          lineStyle: {
            color: colors[i], //改变折线颜色
          },
          areaStyle: {
              // normal: {}
              color: new echarts.graphic.LinearGradient(
                0,
                0,
                0,
                1,
                [
                  {
                    offset: 0,
                    color: colors[i],
                  },
                  {
                    offset: 0.5,
                    color: bgcolors[i],
                  },
                  {
                    offset: 1,
                    color: bgcolors1[i],
                  }
                ],
                false
              )
          },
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
    this.setChart();
  },
};
</script>
<style scoped>
.lineChart {
  width: 100%;
  height: 100%;
}
</style>