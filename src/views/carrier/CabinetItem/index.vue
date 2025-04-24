<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="柜格编号" prop="number">
        <el-input v-model="queryParams.number" placeholder="请输入柜格编号" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>

      <el-form-item label="sn" prop="sn">
        <el-input v-model="queryParams.sn" placeholder="请输入sn" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-button icon="arrow-left" class="pan-back-btn" size="mini" @click="goBack">
        返回
      </el-button>
      <!-- <el-button size="mini" type="primary" @click="onSiteMonitoringAll()"  >全体在位监测</el-button>
      <el-button size="mini" type="primary" @click="siteMonitoringOnTime()"  >定时监测设置</el-button> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <div class="cabinet-info">
      <el-descriptions title="在位柜信息" :column="3" size="medium">
        <el-descriptions-item label="柜组名称">{{ cabinet.cabinetName }}</el-descriptions-item>
        <el-descriptions-item label="ip地址">{{ cabinet.ipAddress }}</el-descriptions-item>
        <el-descriptions-item label="放置地点">{{ cabinet.placement }}</el-descriptions-item>
        <el-descriptions-item label="柜格数">{{ cabinet.cellCount }}</el-descriptions-item>
        <el-descriptions-item label="连接状态">{{ cabinet.connectStatus }}</el-descriptions-item>
        <el-descriptions-item label="设备启用状态">{{ cabinet.status }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <el-table v-loading="loading" :data="CabinetItemList" @selection-change="handleSelectionChange"
      tooltip-effect="dark" row-key="guid">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="柜格编号" align="center" prop="number" />
      <el-table-column label="sn编码" align="center" prop="sn" />
      <el-table-column label="柜格信息" align="center" prop="izMaster">
        <template slot-scope="scope">
          {{ scope.row.izMaster === '1' ? '主柜-柜格' : '副柜-柜格' }}
        </template>
      </el-table-column>
      <el-table-column label="文件列表" align="center" prop="carriers" width="400">
        <template slot-scope="scope">
          <el-tooltip placement="top" v-if="scope.row.carriers">
            <template #content>
              {{ scope.row.carriers ? scope.row.carriers : '-' }}
            </template>
            <div class="carriers_detail">
              <div class="carriers_info">
                {{ scope.row.carriers ? scope.row.carriers : '-' }}
              </div>
              <el-button v-if="scope.row.carriers" size="mini" type="text"
                @click="carriersInfo(scope.row)">详情</el-button>
            </div>
          </el-tooltip>
          <div v-if="!scope.row.carriers"> <span> - </span> </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <!-- <el-button size="mini" type="text" @click="onSiteMonitoring(scope.row.id)" icon="el-icon-search" style="color: #13ce66;">在位监测</el-button> -->
          <!-- <el-button size="mini" type="text" icon="el-icon-edit" @click="assignPermissions(scope.row)"
           v-hasPermi="['carrier:CabinetItem:permission']"
            >分配权限</el-button> -->
          <el-button size="mini" type="text" icon="el-icon-edit" @click="assignPermissions(scope.row)">分配权限</el-button>
          <!-- <el-button size="mini" type="text" icon="el-icon-edit" @click="assignPermissions(scope.row)"
            v-hasPermi="['carrier:CabinetItem:permissionList']"
            >已分配权限</el-button> -->
          <el-button size="mini" type="text" icon="el-icon-info"
            @click="getPermissionsList(scope.row)">已分配权限</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <el-dialog :title="title" width="50%" :visible.sync="dialogOpen" append-to-body @close="cancel">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form :model="permissionForm" ref="permissionForm" :rules="permissionRules" size="small"
            v-show="showSearch" label-width="100px">
            <el-col :span="10">
              <el-form-item label="开始时间" prop="startTime">
                <el-date-picker clearable v-model="permissionForm.startTime" type="date"
                  value-format="yyyy-MM-dd HH:mm:ss" :picker-options="pickerEndDate" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="结束时间" prop="endTime">
                <el-date-picker clearable v-model="permissionForm.endTime" type="date"
                  value-format="yyyy-MM-dd HH:mm:ss" :picker-options="pickerEndDate" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="24" style="margin-top: 10px;">
              <el-form-item label="授权人员 " prop="selectUserName">
                <el-input v-model="selectUserName" placeholder="请输入部门名称或人员" clearable size="small"
                  prefix-icon="el-icon-search" style="margin-bottom: 20px" />
                <div class="detp-tree">
                  <el-tree ref="tree" :data="depTreeOption" :props="defaultProps" show-checkbox
                    :expand-on-click-node="false" :filter-node-method="filterNode" node-key="id" highlight-current
                    @check="handleCheckChange" />
                </div>
              </el-form-item>

            </el-col>

          </el-form>
        </el-col>
      </el-row>

      <div slot="footer">
        <el-button @click="cancel()">取 消</el-button>
        <el-button type="primary" @click="dialogPermissionsSubmit">确 定</el-button>
      </div>
    </el-dialog>


    <el-dialog :title="infoTitle" width="60%" :visible.sync="infoDialogOpen" append-to-body @close="cancelInfoDialog">
      <el-tabs type="border-card" v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="生效中" name="inEffect">
          <transition name="tab-fade">
            <div v-if="activeName === 'inEffect'" :key="'tab1'">
              <el-table v-loading="loading" :data="permissionList">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="姓名" align="center" prop="nickName" />
                <el-table-column label="开始时间" align="center" prop="startTime" />
                <el-table-column label="结束时间" align="center" prop="endTime" />
              </el-table>
              <pagination v-show="infoTotal > 0" :total="infoTotal" :page.sync="infoQueryParams.pageNum"
                :limit.sync="infoQueryParams.pageSize" @pagination="getPermissionsList" />
            </div>
          </transition>
        </el-tab-pane>

        <el-tab-pane label="已失效" name="outEffect">
          <transition name="tab-fade">
            <div v-if="activeName === 'outEffect'" :key="'tab2'">
              <el-table v-loading="loading" :data="permissionList">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="姓名" align="center" prop="nickName" />
                <el-table-column label="开始时间" align="center" prop="startTime" />
                <el-table-column label="结束时间" align="center" prop="endTime" />
              </el-table>

              <pagination v-show="infoTotal > 0" :total="infoTotal" :page.sync="infoQueryParams.pageNum"
                :limit.sync="infoQueryParams.pageSize" @pagination="getPermissionsList" />
            </div>
          </transition>
        </el-tab-pane>
      </el-tabs>

      <div slot="footer">
        <el-button @click="cancelInfoDialog()">关闭</el-button>
      </div>
    </el-dialog>

    <el-dialog :title="filesListTitle" width="78%" :visible.sync="fileDialogOpen" append-to-body
      @close="cancelFileDialog">
      <el-table v-loading="loading" :data="carriers">
        <el-table-column label="载体名称" align="center" prop="name" />
        <el-table-column label="载体编号" align="center" prop="number" />
        <el-table-column label="rfid" align="center" prop="rfid" />
        <el-table-column label="责任人" align="center" prop="responsiblePerson" />
        <el-table-column label="持有人" align="center" prop="holderName" />
        <el-table-column label="载体类型" align="center" prop="typeName" />
        <el-table-column label="密级" align="center" prop="securityLevelName" />
        <el-table-column label="状态" align="center" prop="statusName" />
        <el-table-column label="部门" align="center" prop="departmentName" />
        <el-table-column label="区域" align="center" prop="locationShow" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
      </el-table>

      <pagination v-show=" carriersTotol > 0" :total="carriersTotol" :page.sync="carriersQueryParams.pageNum"
        :limit.sync="carriersQueryParams.pageSize" @pagination="carriersInfo" />

      <div slot="footer">
        <el-button @click="cancelInfoDialog()">关闭</el-button>
      </div>
    </el-dialog>




  </div>
</template>

<script>
import { getDeptTree } from "@/api/flow/template";
import { listCabinetItem, addCabinetAuth, getNormalCabinetAuth, getExpireCabinetAuth, getCarriers,
  cabinetDetection,cabinetItemDetection
 } from "@/api/carrier/CabinetItem";

import {
  getCabinet
} from "@/api/carrier/cabinet";
import { listData } from "@/api/system/dict/data";


export default {
  name: "CabinetItem",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      showTooltip: false,
      // 总条数
      total: 0,
      // 柜格表格数据
      CabinetItemList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      infoRow: {},
      permissionForm: {
        userIds: [],
        startTime: '',
        endTime: '',
      },
      activeName: 'inEffect',
      pickerStartDate: this.disabledStartDate(),
      pickerEndDate: this.disabledEndDate(),
      selectUserName: null,
      selectUserList: [],
      depTreeOption: [],
      permissionList: [],

      defaultProps: {
        children: "children",
        label: "label"
      },
      infoTotal: 0,
      infoQueryParams: {
        pageNum: 1,
        pageSize: 10,
      },
      infoTitle: null,
      infoDialogOpen: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        cabinetId: null,
        number: null,
        sn: null,
      },
      connectStatus: [],
      deviceStatus: [],
      selectedId: null,
      dialogOpen: false,
      title: null,
      infoType: 'Ineffect',
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        cabinetId: [
          { required: true, message: "$comment不能为空", trigger: "blur" }
        ],
      },
      permissionRules: {
        startTime: [
          { required: true, message: "开始时间不能为空", trigger: "change" }
        ],
        endTime: [
          { required: true, message: "结束时间不能为空", trigger: "change" }
        ],
      },
      locationOptions: {},
      smallTree: {},
      areaOptions: {},
      cabinet: {},
      carriers: [],
      selectRow: {},
      fileDialogOpen: false,
      filesListTitle: '',
      carriersTotol: 0,
      carriersQueryParams: {
        pageNum: 1,
        pageSize: 10
      }
    };
  },
  watch: {
    // 根据名称筛选部门树
    selectUserName(val) {
      this.$refs.tree.filter(val);
    }
  },
  async created() {
    let { id } = this.$route.query
    this.queryParams.cabinetId = id;
    this.connectStatus = await this.getlistData('connect_status')
    this.deviceStatus = await this.getlistData('device_status')
    await this.getDeptUserTree();
    await this.getCabinet(id)
    await this.getList();

  },
  methods: {
    /** 查询柜格列表 */
    getList() {
      this.loading = true;
      listCabinetItem(this.queryParams).then(response => {
        this.CabinetItemList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },

    getCabinet(id) {
      getCabinet(id).then(response => {
        response.data.connectStatus = response.data.connectStatus.toString()
        this.cabinet = response.data

        this.cabinet.connectStatus = this.connectStatus.find(item => item.dictValue == this.cabinet.connectStatus)?.dictLabel || ''
        this.cabinet.status = this.deviceStatus.find(item => item.dictValue == this.cabinet.status)?.dictLabel || ''
      });
    },
    // 取消按钮
    cancel() {
      this.dialogOpen = false;
      this.reset();
    },

    cancelInfoDialog() {
      this.infoDialogOpen = false;
      this.infoRow = {},
        this.reset();
    },
    onSiteMonitoring(id){
      cabinetItemDetection(id).then(res => {
        console.log(res)
      })
    },
    siteMonitoringOnTime(){

    },
    onSiteMonitoringAll(){
      let { id } = this.$route.query
      cabinetDetection(id).then(res => {
        console.log(res)
      })
    },
    carriersInfo(row) {
      if(!this.selectRow.id){
        this.selectRow = row
        console.log(this.selectRow)
      }
      this.filesListTitle = '文件列表'
      getCarriers(this.selectRow.id,this.carriersQueryParams).then(res => {
        console.log(res)
        if(res.code == 200) {
          this.carriers = res.rows
          this.carriersTotol = res.total
        } else {
          this.carriers = []
          this.carriersTotol = 0
        }
      })
      this.fileDialogOpen = true
    },

    cancelFileDialog() {
      this.selectRow = {}
      this.carriersTotol = 0
      this.carriersQueryParams = {
        pageNum: 1,
        pageSize: 10
      }
      this.fileDialogOpen = false
    },
    handleClick(tab) {
      if (tab.name == 'inEffect') {
        this.activeName = 'inEffect'
      } else {
        this.activeName = 'outEffect'
      }
      this.getPermissionsList();
    },

    disabledStartDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.returnDate) {
            return time.getTime() > new Date(that.permissionForm.startDate).getTime();
          } else {
            return false
          }
        },
      }
    },
    disabledEndDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.borrowDate) {
            return time.getTime() < new Date(that.permissionForm.endDate).getTime() - 8.64e7;
          } else {
            return false
          }
        },
      }
    },
    goBack() {
      this.$router.back(); // 或者使用 this.$router.go(-1)
    },
    // 表单重置
    reset() {
      this.$refs.tree.setCheckedKeys([]);
      this.form = {
        pageNum: 1,
        pageSize: 10,
        cabinetId: null,
        number: null,
        sn: null,
      };
      this.selectUSerName = '',
        this.permissionForm = {
          userIds: [],
          startDate: '',
          endDate: '',
        },
        this.selectedId = null
      this.resetForm("form");
      this.resetForm("permissionForm");
      this.getList();
    },

    async getPermissionsList(row) {
      if (row) {
        this.infoRow = row
        await getNormalCabinetAuth(this.infoRow.id).then(res => {
          this.infoTotal = res.total
          this.permissionList = res.rows
        })
      } else {
        if (this.activeName === 'outEffect') {
          await getExpireCabinetAuth(this.infoRow.id).then(res => {
            this.infoTotal = res.total
            this.permissionList = res.rows
          })
        } else {

          await getNormalCabinetAuth(this.infoRow.id).then(res => {
            this.infoTotal = res.total
            this.permissionList = res.rows
          })
        }

      }

      this.infoDialogOpen = true;
    },
    async getDeptUserTree() {
      let res = await getDeptTree()
      this.depTreeOption = res.data
    },


    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    dialogPermissionsSubmit() {
      this.$refs['permissionForm'].validate(async valid => {
        if (valid) {
          if (this.permissionForm.userIds.length == 0) {
            this.$message({
              type: 'warning',
              message: '请选择待分配的人员'
            })
          } else {
            let obj = { ...this.permissionForm }
            obj.targetId = this.selectedId;
            addCabinetAuth(obj).then(res => {
              if (res.code == 200) {
                this.$message({
                  type: 'success',
                  message: '分配权限成功'
                })
                this.cancel();
              }
            })
          }
        }
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 分配权限操作 */
    assignPermissions(row) {
      this.selectedId = row.id
      this.dialogOpen = true;
      this.title = '分配柜格权限';
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows || []
    },

    handleCheckChange(data, checked) {
      this.permissionForm.userIds = checked.checkedNodes.filter(e => e.type == -1).map(e => {
        return e.id
      })
    },

    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
  }
};
</script>
<style lang="css" scoped>
.detp-tree {
  height: 300px;
  overflow: auto;
}

::v-deep .tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 1.3s;
}

::v-deep .tab-fade-enter,
.tab-fade-leave-to {
  opacity: 0;
}

.pan-back-btn {
  background: #959594;
  color: #e3edf3;
  border: none !important;
}

.carriers_detail {
  display: flex;
  width: 100%;

  .carriers_info {
    width: calc(100%);
    text-align: center;
  }
}

.monitoring_btn {
  width: 120px;
  height: 32px;
}
</style>