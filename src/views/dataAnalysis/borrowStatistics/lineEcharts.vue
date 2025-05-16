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
        '借阅',
        '归还',
        '逾期'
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
        toolbox: {
          show: true,
          feature: {
            // dataZoom: {
            //     yAxisIndex: 'none'
            // }, //区域缩放，区域缩放还原
            // dataView: { 
            //     readOnly: false
            // }, //数据视图
            magicType: {
                type: ['line', 'bar']
            },  //切换为折线图，切换为柱状图
            // restore: {},  //还原
            // saveAsImage: {}   //保存为图片
          }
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
      let borrowNum = this.echartData.map(val=> val.borrowNum);
      let revertNum = this.echartData.map(val=> val.revertNum);
      let overdueNum = this.echartData.map(val=> val.overdueNum);
      // data3
      let data = [
        borrowNum,
        overdueNum,
        revertNum,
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