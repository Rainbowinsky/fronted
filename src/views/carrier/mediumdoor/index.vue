<template>
  <div class="app-container">

    <TableComp :tableHeight="tableHeight" :columnList="columnList" :tableData="tableData"
               @handleSelectionChange="handleSelectionChange">
      <template slot="header">
        <el-form ref="form" :model="queryParams" label-width="80px" inline>
          <el-form-item label="载体编号">
            <el-input v-model="queryParams.mediumNumber" placeholder="请输入载体编号" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="载体名称">
            <el-input v-model="queryParams.mediumName" placeholder="请输入载体名称" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="设备编号">
            <el-input v-model="queryParams.doorSn" placeholder="请输入设备编号" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="设备名称">
            <el-input v-model="queryParams.doorName" placeholder="请输入设备名称" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="创建人">
            <el-input v-model="queryParams.createNackName" placeholder="请输入创建人" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="删除者">
            <el-input v-model="queryParams.deleteNackName" placeholder="请输入删除人姓名" size="mini"></el-input>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" icon="el-icon-search" @click="getList" size="mini">搜索</el-button>
            <el-button type="primary" icon="el-icon-plus" size="mini" @click="handlAdd">新增授权</el-button>
            <el-button type="primary" icon="el-icon-sort" size="mini" @click="handleCancel">
              取消授权
            </el-button>
            <el-button type="primary" icon="el-icon-sort" size="mini" @click="handerRest">重置</el-button>
          </el-form-item>
        </el-form>
      </template>

      <!-- 操作嵌入 -->
      <template slot="action" slot-scope="{scope}" v-if="!queryParams.izDelete">
        <!-- <el-button type="text" size="mini" icon="el-icon-edit" @click="handlEdit(scope.row)">编辑</el-button> -->
        <el-button type="text" size="mini" icon="el-icon-delete" @click="handleDelete(scope.row)">取消授权</el-button>
        <!-- <el-button type="text" size="mini" icon="el-icon-edit" @click="handlStart(scope.row)">启用</el-button> -->
        <!-- <el-button type="text" size="mini" icon="el-icon-edit" @click="handlStop(scope.row)">停用</el-button> -->
      </template>
    </TableComp>


    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList"/>

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog :close-on-click-modal="false" :title="title" :visible.sync="open" width="800px" append-to-body>
      <div>授权开始时间和结束时间</div>
      <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd hh:mm:ss" type="daterange"
                      range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      <el-form ref="doorform" :model="queryDoorParams" label-width="80px" inline style="margin-top: 40px;">
        <el-form-item label="设备编号">
          <el-input v-model="queryDoorParams.sn" placeholder="请输入设备编号" size="mini"></el-input>
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="queryDoorParams.name" placeholder="请输入设备名称" size="mini"></el-input>
        </el-form-item>

        <el-form-item label="">
          <el-button type="primary" icon="el-icon-search" @click="getDoorList" size="mini">搜索</el-button>
          <el-button type="primary" icon="el-icon-sort" size="mini" @click="handerDoorReset">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table ref="doorTables" :data="doorList" @selection-change="handleDoorSelectionChange">
        <el-table-column type="selection" width="50" align="center"/>
        <el-table-column label="设备名称" align="center" prop="name"/>
        <el-table-column label="设备编号" align="center" prop="sn" :show-overflow-tooltip="true"/>

        <el-table-column label="设备状态" align="center">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="danger">禁用</el-tag>
            <el-tag v-else-if="scope.row.status === 0" type="success">启用</el-tag>
          </template>
          <!-- <template slot-scope="scope">
            <dict-tag :options="dict.type.sys_common_status" :value="scope.row.status" />
          </template> -->
        </el-table-column>

      </el-table>

      <pagination :page.sync="queryDoorParams.pageNum" v-show="totalDoor > 0" :total="totalDoor"
                  :limit.sync="queryDoorParams.pageSize" @pagination="getDoorList"/>

      <el-form ref="mediumform" :model="queryMediumParams" label-width="80px" inline style="margin-top: 40px;">
        <el-form-item label="载体编号">
          <el-input v-model="queryMediumParams.number" placeholder="请输入载体编号" size="mini"></el-input>
        </el-form-item>
        <el-form-item label="载体名称">
          <el-input v-model="queryMediumParams.name" placeholder="请输入载体名称" size="mini"></el-input>
        </el-form-item>

        <el-form-item label="">
          <el-button type="primary" icon="el-icon-search" @click="getMediumList" size="mini">搜索</el-button>
          <el-button type="primary" icon="el-icon-sort" size="mini" @click="handerMediumReset">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table ref="mediumTables" :data="mediumList" @selection-change="handleMediumSelectionChange">
        <el-table-column type="selection" width="50" align="center"/>
        <el-table-column label="载体名称" align="center" prop="name"/>
        <el-table-column label="载体编号" align="center" prop="number" :show-overflow-tooltip="true"/>
        <el-table-column label="载体唯一标识" align="center" prop="rfid"
                         :show-overflow-tooltip="true"/>
        <el-table-column label="载体状态" align="center" prop="statusName">
          <!-- <template slot-scope="scope">
            <dict-tag :options="dict.type.sys_common_status" :value="scope.row.status" />
          </template> -->
        </el-table-column>

      </el-table>

      <pagination v-show="totalMedium > 0" :total="totalMedium" :page.sync="queryMediumParams.pageNum"
                  :limit.sync="queryMediumParams.pageSize" @pagination="getMediumList"/>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {delMediumAuthDoor, listMediumAuthDoor, addMediumAuthDoor} from '@/api/carrier/MediumAuthDoor.js'
import {listCarrierInfo} from '@/api/carrier/CarrierInfo.js'
import {listInductionDoor} from '@/api/carrier/InductionDoor.js'

export default {
  data() {
    return {
      dateRange: [],
      open: false,
      title: '',
      total: 0,
      totalDoor: 0,
      totalMedium: 0,
      queryParams: {
        mediumNumber: '',
        mediumName: '',
        doorName: '',
        doorSn: '',
        status: '',
        pageNum: 1,
        pageSize: 10,
        izDelete: 0
      },
      queryDoorParams: {
        sn: '',
        name: '',
        izDelete: 0
      },
      queryMediumParams: {
        name: '',
        number: '',
        izDelete: 0
      },
      tableData: [],
      doorList: [],
      mediumList: [],
      columnList: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            prop: "mediumNumber",
            label: "载体编号",
          },
          {
            prop: "mediumName",
            label: "载体名称",
            //sortable: true
          },
          {
            prop: "doorSn",
            label: "设备编号",
          },
          {
            prop: "doorName",
            label: "设备名称",
            //sortable: true
          },
          {
            prop: "startTime",
            label: "开始时间",
            //sortable: true
          },
          {
            prop: "endTime",
            label: "结束时间",
            //sortable: true
          },
          {
            prop: "deleteNackName",
            label: "删除人姓名",
            //sortable: true
          },
          {
            prop: "deleteTime",
            label: "删除时间",
            //sortable: true
          },
          {
            prop: "createNackName",
            label: "创建人姓名",
          },
          {
            prop: "createTime",
            label: "创建时间",
          }
        ],
        slot: [
          {
            prop: "action",
            label: "操作",

            align: "left",
          }
        ],
      },
      tableHeight: "50vh",
      useChangeLoading: false,
      multipleSelection: [],
      mMediumSelection: [],
      mDoorSelection: [],
    }
  },
  mounted() {
    this.getList();
  },
  methods: {
    // 取消按钮
    cancel() {
      this.open = false;
      this.handerRest();
    },
    handlAdd() {
      this.open = true;
      this.title = "新增授权";
      this.getDoorList();
      this.getMediumList();
    },
    handerUse() {

    },
    handlEdit(row) {
      this.open = true;
      this.title = "取消授权";
    },
    getList() {
      listMediumAuthDoor(this.queryParams).then(res => {
        console.log(res);
        if (res.code === 200) {
          this.tableData = res.rows;
          this.total = res.total;
        }
      })
    },

    getDoorList() {

      listInductionDoor(this.queryDoorParams).then(res => {
        console.log(res);
        if (res.code === 200) {
          this.doorList = res.rows;
          this.totalDoor = res.total;
        }
      });
    },
    getMediumList() {

      let para = {
        ...this.queryMediumParams,
      };
      listCarrierInfo(para).then((res) => {
        console.log(res)
        this.mediumList = res.rows;
        this.totalMedium = res.total;
      });
    },
    //处理取消授权
    handleCancel() {
      if (this.multipleSelection.length == 0)
        return this.$modal.msgWarning("请选择要取消的授权");
      let arr = [];
      this.multipleSelection.forEach((item) => [arr.push(item.id)]);
      let data = {
        mediumIds: [],
        doorIds: [],
        authIds: arr
      };
      this.$confirm('是否确认取消选中授权?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log("000000");
        delMediumAuthDoor(data).then(res => {
          if (res.code === 200) {

            this.$message({
              type: 'success',
              message: '删除成功!'
            });
          }
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      }).finally(() => {
        this.open = false;
        this.getList();
      });
    },
    handerShowDelete() {
      this.getList();
    },
    //重置
    handerRest() {
      this.queryParams = {
        sn: '',
        name: '',
        status: '',
        pageNum: 1,
        pageSize: 10,
        izDelete: 0
      };
      this.getList();
    },
    handleSelectionChange(e) {
      this.multipleSelection = e;
    },
    handleDoorSelectionChange(e) {
      this.mDoorSelection = e;
    },
    handleMediumSelectionChange(e) {
      this.mMediumSelection = e;
    },
    submitForm() {

      if (this.mDoorSelection.length == 0)
        return this.$modal.msgWarning("请选择要授权的通道门");
      if (this.mMediumSelection.length == 0)
        return this.$modal.msgWarning("请选择要授权的载体");
      let doorarr = [];
      let mediumarr = [];
      this.mDoorSelection.forEach((item) => [doorarr.push(item.id)]);
      this.mMediumSelection.forEach((item) => [mediumarr.push(item.id)]);
      let data = {
        mediumIds: mediumarr,
        doorIds: doorarr,
        startTime: this.dateRange[0],
        endTime: this.dateRange[1]
      };
      this.$confirm('是否确认授权?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        addMediumAuthDoor(data).then(res => {
          if (res.code === 200) {
            this.$message({
              type: 'success',
              message: '操作成功!'
            });
          }
          this.getList();
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      }).finally(() => {
        this.open = false;
        this.getList();
      });
    },
    handleDelete(row) {
      let arr = [];
      arr.push(row.id);
      let data = {
        mediumIds: [],
        doorIds: [],
        authIds: arr
      };
      this.$confirm('是否确认取消选中授权?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        delMediumAuthDoor(data).then(res => {
          if (res.code === 200) {
            this.$message({
              type: 'success',
              message: '删除成功!'
            });
            this.getList();
          }
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      }).finally(() => {
        this.getList();
      });
    },
    handerDoorReset() {
      this.queryDoorParams = {
        sn: '',
        name: '',
        status: '',
        pageNum: 1,
        pageSize: 10,
        izDelete: false
      };
      this.getDoorList();
    },
    handerMediumReset() {
      this.queryMediumParams = {
        number: '',
        name: '',
        status: '',
        pageNum: 1,
        pageSize: 10,
        izDelete: false
      };
      this.getMediumList();
    }
  }
}
</script>
