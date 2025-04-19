<template>
  <div>
    <el-row :gutter="10">
      <el-form class="class_form" :model="dialogForm" ref="dialogForm" size="small" :inline="true" label-width="78px">
        <el-form-item label="载体编号" prop="number">
          <el-input v-model="dialogForm.number" placeholder="请输入载体编号"></el-input>
        </el-form-item>
        <el-form-item label="载体名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="请输入载体名称"></el-input>
        </el-form-item>
        <el-form-item label="载体类型" prop="type">
          <el-select placeholder="请选择载体类型" v-model="dialogForm.type" clearable>
            <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
              :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="密级" prop="securityLevel">
          <el-select placeholder="请选择密级" v-model="dialogForm.securityLevel" @change="selectChange" clearable>
            <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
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
        <div class="fr">
          <el-button type="primary" size="mini" :disabled="!carrier.list.length" @click="handleAdd">全选</el-button>
        </div>
        <el-table v-loading="loading" border :data="carrier.list" ref="carrierTable">
          <el-table-column label="载体编号" align="center" prop="number" />
          <el-table-column label="载体名称" align="center" prop="name" />
          <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <!-- <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="statusName" ></el-table-column> -->
          <el-table-column label="操作" align="center">
            <template slot-scope="scope">
              <el-button size="mini" type="text" icon="el-icon-plus" :disabled="scope.row.selectState"
                @click="selectCarrier(scope.row)">选择</el-button>
              <el-dropdown>
                <el-button class="el-dropdown-link" size="mini" type="text">详情</el-button>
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
        <pagination v-show="carrier.total > 0" :total="carrier.total" :page.sync="carrier.pageNum"
          :limit.sync="carrier.pageSize" @pagination="getScopeCarrier" />
      </el-col>
      <el-col :span="12">
        <div class="fr">
          <el-button type="primary" size="mini" :disabled="!selectList.length" @click="handleDelete">全部移除</el-button>
        </div>
        <el-table border :data="seltCarrier" ref="selectTable">
          <el-table-column label="载体编号" align="center" prop="number" />
          <el-table-column label="载体名称" align="center" prop="name" />
          <!-- <el-table-column label="责任人" align="center" prop="responsiblePerson" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="保密级别" align="center" prop="securityLevelName" />
          <el-table-column label="状态" align="center" prop="statusName" ></el-table-column> -->
          <el-table-column width="180" v-if="userField" :label="userField == 'distributeTo' ? '接收人' : '外带人'"
            align="center" prop="userName">
            <template slot-scope="{row}">
              <el-select filterable placeholder="请选择" :key="row.id + 'select'" v-model="row[userField]"
                @change="selectUserChange($event, row)" clearable>
                <el-option v-for="item in seletUser" :key="item.userId" :label="item.copyUserName" :value="item.userId">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column width="180" v-if="userField == 'distributeTo'" label="柜格" align="center" prop="dengyix">
            <template slot-scope="{row}">
              <el-select filterable placeholder="请选择柜格" v-model="row.cabinetCellIds"
                @change="selectCabinetChange($event, row)" clearable>
                <el-option v-for="item in selectCellList" :key="item.targetId" :label="item.cabinet"
                  :value="item.targetId">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" width="65">
            <template slot-scope="scope">
              <el-button size="mini" type="text" icon="el-icon-plus"
                @click="deleteCarrier(scope.row, scope.$index)">移除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="pages.total > 0" :total="pages.total" :page.sync="pages.pageNum"
          :limit.sync="pages.pageSize" />
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { listData } from "@/api/system/dict/data";
import { getScopeCarrier, getSelectCellList, getResponsibleCarrier, getHolderCarrier } from "@/api/carrier/CarrierInfo";

export default {
  props: {
    userField: {
      type: String,
      default: ''
    },
    seletUser: {
      type: Array,
      default: []
    }
  },
  data() {
    return {
      list: [],
      selectList: [],
      loading: false,
      dialogForm: {
        number: '',
        name: '',
        type: '',
        securityLevel: '',
      },
      secrecyLevel: [],
      carrierOptions: [],
      selectCellList: [],
      carrier: {
        list: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
      },
      pages: {
        pageSize: 10,
        pageNum: 1,
        total: 0,
      },
    }
  },
  computed: {
    seltCarrier() {
      this.pages.total = this.selectList.length
      return this.selectList.slice((this.pages.pageNum - 1) * this.pages.pageSize, this.pages.pageNum * this.pages.pageSize)
    }
  },
  methods: {
    async init() {
      this.getSelectCellList(this.$store.getters.userId);
      this.getScopeCarrier()
      this.carrierOptions = await this.getlistData('carrier_type')
      this.secrecyLevel = await this.getlistData('secrecy_level')
    },
    selectCarrier(row) {
      this.$set(row, 'selectState', true)
      // 如果是出入申请 带出人默认人是提交申请的用户自己
      let newRow = { ...row }
      if (this.userField == 'inoutTo') {
        newRow.inoutTo = this.$store.getters.userId
        let user = this.seletUser.find(e => e.userId == this.$store.getters.userId).nickName
        newRow.inoutToName = user ? user : ''
      }
      this.selectList.push(newRow)
    },
    deleteCarrier(row, idx) {
      this.selectList.splice(idx, 1)
      let index = this.carrier.list.findIndex(e => e.id == row.id)
      if (index !== -1) this.$set(this.carrier.list[index], 'selectState', false)
    },
    handleAdd() {
      this.carrier.list.forEach(item => {
        let idx = this.selectList.findIndex(i => i.id == item.id)
        if (idx < 0) this.selectList.push(item)
        this.$set(item, 'selectState', true)
      })
    },
    handleDelete() {
      this.selectList.forEach(item => {
        let idx = this.carrier.list.findIndex(i => i.id == item.id)
        if (idx > -1) this.$set(this.carrier.list[idx], 'selectState', false)
      })
      this.selectList = []
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async getScopeCarrier() {
      this.loading = true
      let { pageNum, pageSize } = this.carrier
      if (this.userField == 'distributeTo') {
        let res = await getResponsibleCarrier({ pageNum, pageSize, ...this.dialogForm })
        if (res.code == 200) {
          this.carrier.list = res.rows
          this.carrier.total = res.total
          this.carrier.list.forEach(item => {
            let idx = this.selectList.findIndex(i => i.id == item.id)
            if (idx > -1) this.$set(item, 'selectState', true)
          })
        }
        this.loading = false
      } else if (this.userField == 'inoutTo') {
        let res = await getHolderCarrier({ pageNum, pageSize, ...this.dialogForm })
        if (res.code == 200) {
          this.carrier.list = res.rows
          this.carrier.total = res.total
          this.carrier.list.forEach(item => {
            let idx = this.selectList.findIndex(i => i.id == item.id)
            if (idx > -1) this.$set(item, 'selectState', true)
          })
        }
        this.loading = false
      }
      else {
        let res = await getScopeCarrier({ pageNum, pageSize, ...this.dialogForm })
        if (res.code == 200) {
          this.carrier.list = res.rows
          this.carrier.total = res.total
          this.carrier.list.forEach(item => {
            let idx = this.selectList.findIndex(i => i.id == item.id)
            if (idx > -1) this.$set(item, 'selectState', true)
          })
        }
        this.loading = false
      }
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
      if (refresh) this.handleCarrierQuery()
    },
    selectUserChange(value, row) {
      console.log(value, row)
      if (value) {
        let inoutToName = this.seletUser.find(e => e.userId == value).nickName
        console.log(inoutToName)
        if (this.userField == 'inoutTo') {
         this.$set(row, 'inoutTo', value), this.$set(row, 'inoutToName', inoutToName)

          console.log(this.selectList.find(e => e.id == row.id).inoutTo)
        } else if (this.userField == 'distributeTo') {
          row.distributeTo = value
          row.distributeToName = inoutToName
        }
        row = { ...row }
      } else {
        if (this.userField == 'inoutTo') {
          row.inoutTo = ''
          row.inoutToName = ''
        } else if (this.userField == 'distributeTo') {
          row.distributeTo = ''
          row.distributeToName = ''
        }
      }
    },
    selectCabinetChange(value, row) {
      if (value) {
        let cabinet = this.selectCellList.find(e => e.targetId == value).cabinet
        let targetId = this.selectCellList.find(e => e.targetId == value).targetId
        this.$set(row, 'cabinetCellIdsName', cabinet)
      } else {
        if (this.userField == 'distributeTo') {
          row.cabinetCellIdsName = ''
        }
      }

    },
    async getSelectCellList(id) {
      let res = await getSelectCellList(id)
      if (res.code == 200) {
        this.selectCellList = res.data || []
      }
    },
  }
}
</script>
<style lang="scss" scoped>
.details {
  padding: 2px 7px;
  font-size: 14px;

  .item {
    display: flex;
    justify-content: space-between;
  }
}
</style>