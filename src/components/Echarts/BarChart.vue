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
        '在线',
        '离线',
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
        grid: {
          top: '20%',
          left: '5%',
          right: '5%',
          bottom: '0%',
          containLabel: true
        },
        legend: {
          data: this.legend,
          icon: 'rect',
          top: '5%',
          itemGap: 20,
          itemWidth: 30,
          itemHeight: 10,
          textStyle: {
            fontSize: 12,
          },
        },
        xAxis: {
          axisLabel: {
            show: true,
            color: '#84868e',
          },
          data: this.echartData.map(e => e.name),
          axisLine: {
            show: true,
            lineStyle: {
              color:'#84868e',
            }
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#84868e',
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
      let colors = ["#2f7aff", "#d63932"]
      let onData = this.echartData.map(e => e.on)
      let offData = this.echartData.map(e => e.off)
      let data = [onData, offData]
      let tempData  = []
      for (let i = 0; i < data.length; i++) {
        tempData.push({
          name: this.legend[i],
          type: 'bar',
          barWidth: 50,
          stack:'在线',
          itemStyle: {
            // borderRadius: [10, 10, 10, 10],
            color: colors[i],
            borderWidth: 1,
            // borderColor: "black"
          },
          data: data[i]
        })
      }
      const stackInfo = {};
      for (let i = 0; i < tempData[0].data.length; ++i) {
        for (let j = 0; j < tempData.length; ++j) {
          const stackName = tempData[j].stack;
          if (!stackName) {
            continue;
          }
          if (!stackInfo[stackName]) {
            stackInfo[stackName] = {
              stackStart: [],
              stackEnd: []
            };
          }
          const info = stackInfo[stackName];
          const data = tempData[j].data[i];
          if (data && data !== '-') {
            if (info.stackStart[i] == null) {
              info.stackStart[i] = j;
            }
            info.stackEnd[i] = j;
          }
        }
      }
      for (let i = 0; i < tempData.length; ++i) {
        const data = tempData[i].data;
        const info = stackInfo[tempData[i].stack];
        for (let j = 0; j < tempData[i].data.length; ++j) {
          // const isStart = info.stackStart[j] === i;
          const isEnd = info.stackEnd[j] === i;
          const topBorder = isEnd ? 20 : 0;
          const bottomBorder = 0;
          data[j] = {
            value: data[j],
            itemStyle: {
              borderRadius: [topBorder, topBorder, bottomBorder, bottomBorder]
            }
          };
        }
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
