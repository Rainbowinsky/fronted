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
      chart: null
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
        grid: {
          top: '10%',
          left: '10%',
          right: '10%',
          bottom: '10%',
          containLabel: true
        },
        xAxis: {
          show: false,
          axisLabel: {
            formatter: '{value} 位',
            show: true
          },
          splitLine: { show: false },
          axisLine: {
            show: true
          }
        },
        yAxis: {
          type: 'category',
          inverse: true, // 倒叙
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
          data: ['携带外出', '逾期']
        },
        series: [
          {
            name: '',
            type: 'bar',
            barWidth: 30,
            showBackground: true,
            barMaxWidth: 20,
            barMinWidth: 5,
            itemStyle: {
              borderRadius: [10, 10, 10, 10],
              color: (params) => {
                var colors = ['#40afd0', '#e4c190'];
                return colors[params.dataIndex];
              },
              borderWidth: 1,
              borderColor: "black"
            },
            data: [this.echartData.borrowNum, this.echartData.overdueNum]
          }
        ]
      })
      window.addEventListener("resize", () => {
        this.chart.resize();
      });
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
