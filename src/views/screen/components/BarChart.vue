<template>
  <div class="barChart"></div>
</template>

<script>
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
export default {
  props:['echartData'],
  data() {
    return {
      chart: null,
      legend: [
        '外出',
        '归还',
        '逾期',
      ]
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
    })
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$el, 'macarons')
      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        title: {
          text: '近7天数据', // 主标题文本
          left: '5%',
          top: '3%', // 标题水平位置
          textStyle: { // 主标题样式
            color: '#aedefe',
            fontSize: 16,
          }
        },
        grid: {
          top: '20%',
          left: '5%',
          right: '5%',
          bottom: '5%',
          containLabel: true
        },
        legend: {
          data: this.legend,
          icon: 'rect',
          top: '10%',
          itemGap: 20,
          itemWidth: 30,
          itemHeight: 10,
          textStyle: {
            fontSize: 12,
            color: "#fff",
          },
        },
        toolbox: {
          show: true,
          top: '8%',
          feature: {
            magicType: {
                type: ['line', 'bar']
            },  //切换为折线图，切换为柱状图
          }
        },
        xAxis: {
          axisLabel: {
            show: true
          },
          data: this.echartData.map(val=> val.times),
          axisLine: {
            show: true
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#97cedf',
            fontWeight: 700,
            formatter: (val) => {
              return `${val}`;
            }
          },
          axisLine: {
            show: false // 轴线
          },
          axisTick: {
            show: false // 刻度线
          },
        },
        series:this.setEchData()
      })
      window.addEventListener("resize", () => {
        this.chart.resize();
      });
    },
    setEchData() {
      let colors =["#3eaaca", "#0840c4", "#e4c190"]
      let data1 = this.echartData.map(e=> e.outNum)
      let data2 = this.echartData.map(e => e.revertNum)
      let data3 = this.echartData.map(e=> e.overdueNum)
      let tempData = []
      let data = [data1, data2, data3]
      for (let i = 0; i < data.length; i++) {
        tempData.push(
        {
          name: this.legend[i],
          type: 'bar',
          barWidth: 12,
          showBackground: false,
          barMinWidth: 5,
          itemStyle: {
            // borderRadius: [10, 10, 10, 10],
            color: colors[i],
            borderWidth: 1,
            // borderColor: "black"
          },
          data: data[i]
        })
      }
      return tempData
    }
  },
  beforeDestroy() {
    window.removeEventListener("resize", () => {
      this.chart = null;
    })
  },
}
</script>

<style scoped>
.barChart {
  width: 100%;
  height: 100%;
}
</style>
