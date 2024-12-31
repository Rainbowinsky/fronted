<template>
  <div class="pie-echart"></div>
</template>

<script>
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
// import resize from './mixins/resize'

export default {
  // mixins: [resize],
  props: {
    echartData: {
      type: Array,
      default: () => []
    },
  },
  data() {
    return {
      chart: null
    }
  },
  // watch: {
  //   echartData(newVal, oldVal) {
  //     if (newVal) {
  //       this.initChart();
  //     }
  //   },
  // },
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
      // this.chart.clear();
      this.chart.setOption({
        tooltip: {
          trigger: 'item',
          formatter: '{b} : {c}'
        },
        legend: {
          orient: 'vertical',
          left: '5%',
          top: 'center',
          itemGap: 20,
          itemWidth: 15,
          itemHeight: 15,
          textStyle: {
            fontSize: 12,
            color: "#fff",
          },
          // textStyle: {
          //   color: "white",
          //   rich: {
          //     a: {
          //       fontSize: 20,
          //       align: "left",
          //       padding: [0, 0, 0, 10],
          //     },
          //     b: {
          //       fontSize: 20,
          //       align: "right",
          //       padding: [0, 0, 0, 30],
          //       lineHeight: 25,
          //     },
          //   },
          // },
        },
        //大屏饼图颜色配置
        color: ["#0051ff","#fff011", "#00aaff","#33ffbb","#ffef9c","#ff9c3c","#657aff","#b8ff78","#d065e6"],
        series: [
          {
            name: '',
            type: 'pie',
            // roseType: 'radius',
            center: ["50%", "50%"],
            radius: ["60%", "70%"],
            // silent:'false',//图形是否不响应和触发鼠标事件，默认为 false，即响应和触发鼠标事件。
            data: this.echartData,
            animationEasing: 'cubicInOut',
            animationDuration: 1200,
            // hoverAnimation: false,
            itemStyle: {
              borderRadius: 10,
              borderWidth: 2,
            },
            label: {
              show: false,
              labelLine: {
                normal: {
                  show: false,
                },
              },
            },
            emphasis: {
              label: {
                fontSize: "20",
                fontWeight: "bold",
              },
            },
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
<style lang="scss" scoped>
.pie-echart{
  width: 100%;
  height: 100%;
}
</style>
