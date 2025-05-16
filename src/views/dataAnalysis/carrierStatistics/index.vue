<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="多维分析" name="1">
        <transition name="tab-fade">
          <div v-if="activeName === '1'" :key="'tab1'">
            <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch"
              label-width="120px">

              <el-form-item label="部门" prop="departmentId">
                <el-select placeholder="请选择部门" v-model="queryParams.departmentId" :disabled="disabled"
                  @change="departValChange" clearable>
                  <el-option v-for="item in departOptions" :key="item.deptId" :label="item.deptName"
                    :value="item.deptId">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="区域">
                <el-cascader v-model="locations" :options="areaOptions" @change="handleAreaChange" :disabled="disabled"
                  :props="{
                    checkStrictly: true,
                    label: 'regionName',
                    value: 'regionName',
                  }" clearable></el-cascader>
              </el-form-item>
              <el-form-item label="载体类型" prop="type">
                <el-select placeholder="请选择载体类型" v-model="queryParams.type" style="width: 200px;" @change="typeChange"
                  clearable>
                  <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="密级" prop="securityLevel">
                <el-select style="width: 200px;" placeholder="请选择密级" v-model="queryParams.securityLevel"
                  @change="securityValChange" :disabled="disabled" clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="状态" prop="status">
                <el-select placeholder="请选择状态" v-model="queryParams.status" :disabled="disabled"
                  @change="statusValChange" clearable>
                  <el-option v-for="item in statusOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="列表展示字段">
                <el-checkbox-group v-model="labels" ref="labelsCheck" @change="labelsValChange">
                  <el-checkbox label="izDepartmentId">部门</el-checkbox>
                  <el-checkbox label="izLocationId">区域</el-checkbox>
                  <el-checkbox label="izType">类型</el-checkbox>
                  <el-checkbox label="izSecurityLevel">密级</el-checkbox>
                  <el-checkbox label="izStatus">状态</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryList">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQueryList">重置</el-button>
              </el-form-item>
            </el-form>
            <el-col :span="1.5" style="margin-bottom: 15px;">
              <el-button type="warning" plain icon="el-icon-download" size="mini" @click="exportExcel">导出</el-button>
            </el-col>
            <right-toolbar :showSearch.sync="showSearch" @queryTable="getList">
            </right-toolbar>

            <el-table height="500" v-loading="loading" :data="tableList" :queryParams="queryParams">
              <el-table-column prop="departmentName" label="部门" v-if="queryParams.izDepartmentId"></el-table-column>
              <el-table-column prop="locationShow" label="区域" v-if="queryParams.izLocationId"></el-table-column>
              <el-table-column prop="typeName" label="类型" v-if="queryParams.izType"></el-table-column>
              <el-table-column prop="securityLevelName" label="密级" v-if="queryParams.izSecurityLevel"></el-table-column>
              <el-table-column prop="statusName" label="状态" v-if="queryParams.izStatus"></el-table-column>
              <el-table-column prop="count" label="数量"></el-table-column>
              <template #action="{ scope }">
              </template>
            </el-table>
            <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
              :limit.sync="queryParams.pageSize" @pagination="getList" />
          </div>
        </transition>
      </el-tab-pane>
      <el-tab-pane label="趋势图" name="2">
        <transition name="tab-fade">
          <div v-if="activeName === '2'" :key="'tab2'">
            <el-form :model="queryForm" ref="queryForm" size="small" :inline="true" label-width="68px">
              <el-form-item label="统计纬度" prop="timeType">
                <el-select v-model="queryForm.timeType">
                  <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item style="margin-left: 30px;">
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <div class="echart-container">
              <div class="echart-box">
                <lineEcharts :echartData="echartData" />
              </div>
            </div>
          </div>
        </transition>
      </el-tab-pane>
    </el-tabs>


  </div>
</template>

<script>
import { postCarrierStatistics } from "@/api/dataAnalysis/index"
import LineEcharts from "./lineEcharts";
import { listData } from "@/api/system/dict/data";
import { listDept } from "@/api/system/dept";
import { listLocation } from "@/api/carrier/location";
import { multiStatistics } from "@/api/carrier/CarrierInfo.js";
import ExcelJS from "exceljs";
import { Switch } from "element-ui";
export default {
  name: "CarrierStatistics",
  data() {
    return {
      activeName: '1',
      departOptions: [],
      carrierOptions: [],
      secrecyLevel: [],
      areaOptions: [],
      statusOptions: [],
      showSearch: true,
      disabled: false,
      selectStatus: false,
      total: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        type: '',
        departmentId: '',
        locationShow: '',
        status: '',
        securityLevel: '',
        izSecurityLevel: true,
        izType: true,
        izStatus: true,
        izDepartmentId: true,
        izLocationId: true,
      },
      locations: [],
      queryForm: {
        timeType: 3,
        date: [],
      },

      loading: false,
      echartData: [],
      tableList: [],
      labels: ['izDepartmentId', 'izLocationId', 'izType', 'izSecurityLevel', 'izStatus'],
      options: [
        { label: '日', value: 3 },
        { label: '月', value: 2 },
        { label: '年', value: 1 },
      ],
      execelOptions: [
        {
          titleMerge: 'A1:C1',
        },
        {
          titleMerge: 'A1:D1',
        },
        {
          titleMerge: 'A1:E1',
        },
        {
          titleMerge: 'A1:F1',
        },
        {
          titleMerge: 'A1:G1',
        },
      ]
    };
  },
  components: {
    LineEcharts
  },
  mounted() {
    this.getQueryData();
    this.getList();
  },
  methods: {
    async getQueryData() {
      Promise.all([listData({ dictType: 'carrier_type' }), listData({ dictType: 'secrecy_level' }),
      listLocation(), listDept(), listData({ dictType: 'carrier_status' })
      ]).then(res => {
        if (res[0].code == 200) {
          this.carrierOptions = res[0].rows;
        }
        if (res[1].code == 200) {
          this.secrecyLevel = res[1].rows;
        }
        if (res[2].code == 200) {
          this.areaOptions = this.handleTree(res[2].rows);
        }
        if (res[3].code == 200) {
          this.departOptions = res[3].data.filter(e => e.parentId !== '0')
        }
        if (res[4].code == 200) {
          this.statusOptions = res[4].rows;
        }
      })
    },

    handleClick(tab, event) {
      switch (tab.name) {
        case '1':
          this.getList();
          break;
        case '2':
          this.resetQueryList();
          this.setDate()
          this.getCarrierStatistics()
          break;
      }
    },
    handleQueryList() {
      this.queryParams.pageNum = 1;
      this.getList();
    },

    async getList() {
      await multiStatistics(this.queryParams).then(res => {
        if (res.code == 200) {
          this.total = res.total
          this.tableList = res.rows
        }
      })
    },
    resetQueryList() {
      this.resetForm("queryForm");
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        type: '',
        departmentId: '',
        locationShow: '',
        status: '',
        securityLevel: '',
        izSecurityLevel: true,
        izType: true,
        izStatus: true,
        izDepartmentId: true,
        izLocationId: true,
      };
      this.labels = ['izDepartmentId', 'izLocationId', 'izType', 'izSecurityLevel', 'izStatus']
      this.locations = []
      this.handleQueryList();
    },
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
        startTime: this.queryForm.date && this.queryForm.date.length ? this.queryForm.date[0] : '',
        endTime: this.queryForm.date && this.queryForm.date.length ? this.queryForm.date[1] : '',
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
    typeChange(value) {
      this.queryParams.type = value;
    },
    labelsValChange(value) {
      if (value.length > 0) {
        this.labels = value
        this.queryParams.izSecurityLevel = false,
          this.queryParams.izType = false,
          this.queryParams.izStatus = false,
          this.queryParams.izDepartmentId = false,
          this.queryParams.izLocationId = false,
          value.forEach(e => {
            this.queryParams[e] = true;
          });
      } else {
        this.$message({
          message: '必须要选择一个内容',
          type: 'warning'
        });
        this.labels = []
        this.queryParams.izSecurityLevel = false
        this.queryParams.izType = false
        this.queryParams.izStatus = false
        this.queryParams.izDepartmentId = false
        this.queryParams.izLocationId = false
        const checkboxList = this.$refs.labelsCheck.$children;
        if (checkboxList.length > 0) {
          const firstLabel = checkboxList[0].label;
          if (!this.labels.includes(firstLabel)) {
            this.labels.push(firstLabel);
            this.queryParams.izDepartmentId = true;
          }
        }
      }
      this.getList();
    },
    departValChange(value) {
      this.queryParams.departmentId = value;
    },
    handleAreaChange(value) {
      if (value.length == 1) {
        this.queryParams.locationShow = value[0]
      } else if (value.length > 1) {
        this.queryParams.locationShow = ''
        for (let i = 0; i < value.length; i++) {
          if (i !== value.length - 1) {
            this.queryParams.locationShow += value[i] + '/'
          } else {
            this.queryParams.locationShow += value[i]
          }
        }
      }
    },
    statusValChange(value) {
      this.queryParams.status = value
    },
    securityValChange(value) {
      this.queryParams.securityLevel = value
    },
    handleExport() {
      // this.download('carrier/CarrierInfo/export', {
      //   ...this.queryParams, carrierIds: this.ids
      // }, `载体信息_${new Date().getTime()}.xlsx`)
    },
    returnTitle(type) {
      switch (type) {
        case "izDepartmentId":
          return { title: '部门', columns: { width: 30 } };
        case "izLocationId":
          return { title: '区域', columns: { width: 30 } };
        case "izType":
          return { title: '类型', columns: { width: 10 } };
        case "izSecurityLevel":
          return { title: '密级', columns: { width: 10 } };
        case "izStatus":
          return { title: '状态', columns: { width: 10 } };
        default:
          return null;
      }
    },

    returnData(type, obj) {
      switch (type) {
        case "izDepartmentId":
          return obj.departmentName;
        case "izLocationId":
          return obj.locationShow;
        case "izType":
          return obj.typeName;
        case "izSecurityLevel":
          return obj.securityLevelName;
        case "izStatus":
          return obj.statusName;
        case "count":
          return obj.count;
        default:
          // 可根据实际需求修改默认返回值
          return null;
      }
    },





    async exportExcel() {
      if (this.tableList.length == 0) {
        this.$message({
          message: '当前无数据可以导出',
          type: 'warning',
          duration: 1000
        })
        return
      }
      const workbook = new ExcelJS.Workbook();
      // 创建一个工作表 elecel里面可以有多个工作表
      const worksheet = workbook.addWorksheet("Sheet1");
      // 定义文章标题
      const articleTitle = '载体统计多维分析';

      // 合并第一行的前三个单元格
      worksheet.mergeCells(this.execelOptions[this.labels.length - 1].titleMerge);
      // 获取合并后的单元格
      const mergedCell = worksheet.getCell('A1');
      // 设置合并后单元格的值为文章标题
      mergedCell.value = articleTitle;
      // 设置单元格样式，使其内容居中显示
      mergedCell.alignment = { horizontal: 'center', vertical: 'middle' };
      // 可以为标题设置字体样式，如加粗、字号等
      mergedCell.font = { bold: true, size: 18 }
      let titels = { A: '序号' }
      let columns = [];
      columns.push({ width: 10 })
      for (let i = 0; i < this.labels.length; i++) {
        let obj = this.returnTitle(this.labels[i]);
        if (i == 0) {
          titels.B = obj.title
        } else if (i == 1) {
          titels.C = obj.title
        } else if (i == 2) {
          titels.D = obj.title
        } else if (i == 3) {
          titels.E = obj.title
        } else if (i == 4) {
          titels.F = obj.title
        }
        columns.push(obj.columns)
      }

      let length = this.labels.length
      if (length == 1) {
        titels.C = '数量'
      } else if (length == 2) {
        titels.D = '数量'
      } else if (length == 3) {
        titels.E = '数量'
      } else if (length == 4) {
        titels.F = '数量'
      } else if (length == 5) {
        titels.G = '数量'
      }

      columns.push({ width: 10 })
      let excelLabel = titels

      // 设置创建的工作表的表头
      for (let key in excelLabel) {
        worksheet.getCell(key + "2").value = excelLabel[key]
        worksheet.getCell(key + "2").font = { bold: true }
      }

      for (let i = 0; i < this.tableList.length; i++) {
        let data = []
        data.push(i + 1);
        for (let a = 0; a < this.labels.length; a++) {
          data.push(this.returnData(this.labels[a], this.tableList[i]));
        }
        data.push(this.returnData('count', this.tableList[i]));
        worksheet.addRow(data);
      }

      worksheet.columns = columns

      // 导出Excel文件
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      let str = this.formatDateMethod(new Date());
      link.download =  "载体统计多维分析" + str + ".xlsx";
      link.click();
      URL.revokeObjectURL(url);
    },

    formatDateMethod(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}${month}${day}${hours}${minutes}${seconds}`;
    },

    handleQuery() {
      this.getCarrierStatistics()
    },
    resetQuery() {
      this.queryForm = {
        timeType: 1,
        date: [],
      }
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep .el-tabs__content {
  overflow: visible;
}

.echart-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}

.echart-box {
  width: 80%;
  height: calc(100vh - 350px);
}

::v-deep .tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 1.3s;
}

::v-deep .tab-fade-enter,
.tab-fade-leave-to {
  opacity: 0;
}
</style>
