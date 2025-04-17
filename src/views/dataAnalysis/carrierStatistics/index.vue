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
            <el-col :span="1.5">
              <el-button type="warning" plain icon="el-icon-download" size="mini" @click="handleExport"
                v-hasPermi="['carrier:carrierInfo:export']">导出</el-button>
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
      labels: ['izSecurityLevel', 'izType', 'izStatus', 'izDepartmentId', 'izLocationId'],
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
          console.log(res[3])
          this.departOptions = res[3].data.filter(e => e.parentId !== '0')
        }
        if (res[4].code == 200) {
          console.log(res[4])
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
      this.labels = ['izSecurityLevel', 'izType', 'izStatus', 'izDepartmentId', 'izLocationId']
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
        console.log(this.queryParams.locationShow)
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
