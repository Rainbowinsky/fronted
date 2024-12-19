<template>
  <div>
    <el-row :gutter="10">
      <el-form class="class_form" :model="dialogForm" ref="dialogForm" size="small" :inline="true" label-width="68px">
        <el-form-item label="载体编号" prop="number">
          <el-input v-model="dialogForm.number" placeholder="请输入载体编号"></el-input>
        </el-form-item>
        <el-form-item label="载体名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="请输入载体名称"></el-input>
        </el-form-item>
        <el-form-item label="载体类型" prop="type">
          <el-select
          placeholder="请选择载体类型"
          v-model="dialogForm.type"
          clearable>
            <el-option
            v-for="item in carrierOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="密级" prop="securityLevel">
          <el-select
          placeholder="请选择密级"
          v-model="dialogForm.securityLevel"
          @change="selectChange"
          clearable>
            <el-option
            v-for="item in secrecyLevel"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleCarrierQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetCarrierQuery(true)">重置</el-button>
        </el-form-item>
      </el-form>
      <el-col :span="12">
        <div>
          <el-button type="primary" size="mini" @click="handleAdd">全选</el-button>
        </div>
        <el-table v-loading="loading" :data="carrier.list" ref="carrierTable">
          <el-table-column label="载体编号" align="center" prop="number" />
          <el-table-column label="载体名称" align="center" prop="name" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <!-- <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="statusName" ></el-table-column> -->
          <el-table-column label="操作" align="center">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-plus"
                :disabled="scope.row.selectState"
                @click="selectCarrier(scope.row)"
              >选择</el-button>
              <el-dropdown>
                <el-button
                  class="el-dropdown-link"
                  size="mini"
                  type="text"
                >详情</el-button>
                <el-dropdown-menu slot="dropdown">
                  <div class="details">
                    <div class="item"><span>载体类型：</span><span>{{ scope.row.typeName }}</span></div>
                    <div class="item"><span>保密级别：</span><span>{{ scope.row.securityLevelName }}</span></div>
                    <div class="item"><span>状态：</span><span>{{ scope.row.statusName }}</span></div>
                  </div>
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="carrier.total>0"
          :total="carrier.total"
          :page.sync="carrier.pageNum"
          :limit.sync="carrier.pageSize"
          @pagination="getScopeCarrier"
        />
      </el-col>
      <el-col :span="12">
        <el-table v-loading="dataLoading" :data="selectList" ref="selectTable">
          <el-table-column label="载体编号" align="center" prop="number" />
          <el-table-column label="载体名称" align="center" prop="name" />
          <!-- <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="statusName" ></el-table-column> -->
          <el-table-column label="操作" align="center">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-plus"
                @click="deleteCarrier(scope.row,scope.$index)"
              >移除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- <pagination
          v-show="carrier.total>0"
          :total="carrier.total"
          :page.sync="carrier.pageNum"
          :limit.sync="carrier.pageSize"
          @pagination="getScopeCarrier"
        /> -->
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier } from "@/api/carrier/CarrierInfo";

export default {
  data() {
    return {
      list: [],
      selectList: [],
      loading: false,
      dataLoading: false,
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel:'',
      },
      secrecyLevel: [],
      carrierOptions:[],
      carrier: {
        list: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
      },
    }
  },

  async mounted() {
    this.getScopeCarrier()
    this.carrierOptions = await this.getlistData('carrier_type')
    this.secrecyLevel = await this.getlistData('secrecy_level')
  },
  methods: {
    selectCarrier(row) {
      this.$set(row,'selectState',true)
      this.selectList.push(row)
    },
    deleteCarrier(row,idx) {
      this.selectList.splice(idx, 1)
      let index = this.carrier.list.findIndex(e => e.id == row.id)
      if (index !== -1) this.$set(this.carrier.list[index],'selectState',false)
    },
    handleAdd() {
      this.carrier.list.forEach(item => {
        let idx = this.selectList.findIndex(i => i.id == item.id)
        if(idx < 0) this.selectList.push(item)
        this.$set(item,'selectState',true)
      })
      console.log(this.carrier.list,'this.carrier.list')
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async getScopeCarrier() {
      this.dataLoading = true
      let { pageNum, pageSize } = this.carrier
      let res = await getScopeCarrier({pageNum, pageSize,...this.dialogForm})
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
      this.dataLoading = false
    },
    selectChange(value) {
      this.dialogForm.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
    },
    handleCarrierQuery() {
      this.carrier.pageNum = 1;
      this.getScopeCarrier()
    },
    resetCarrierQuery(refresh) {
      this.resetForm("dialogForm");
      if(refresh) this.handleCarrierQuery()
    },
  }
}
</script>
<style lang="scss" scoped>
.details{
  padding: 2px 7px;
  font-size: 14px;
  .item{
    display: flex;
    justify-content: space-between;
  }
}
</style>