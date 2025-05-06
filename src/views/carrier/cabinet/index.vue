<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="ip地址" prop="ipAddress">
        <el-input v-model="queryParams.ipAddress" placeholder="请输入ip地址" clearable />
      </el-form-item>
      <el-form-item label="柜组名称" prop="cabinetName">
        <el-input v-model="queryParams.cabinetName" placeholder="请输入柜组名称" clearable />
      </el-form-item>
      <el-form-item label="连接状态" prop="connectStatus">
        <el-select v-model="queryParams.connectStatus" placeholder="请选择状态">
          <el-option v-for="item in connectStatus" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['carrier:cabinet:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single" @click="handleUpdate"
          v-hasPermi="['carrier:cabinet:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['carrier:cabinet:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button size="mini" type="primary" v-hasPermi="['carrier:cabinet:task']" @click="openStocktakingDialog()">柜格盘点日志</el-button>
      </el-col>


    
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:cabinet:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="cabinetList" @selection-change="handleSelectionChange"
      :default-expand-all="isExpandAll" :tree-props="{ children: 'cabinetItemList', hasChildren: 'hasChildren' }">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column v-for="item in columns" :key="item.prop" :prop="item.prop" :label="item.label"
        :formatter="item.formatter"></el-table-column>
      <el-table-column label="操作" width="150" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
            
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:cabinet:edit']">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:cabinet:remove']">删除</el-button>
            <el-dropdown>
              <span class="el-dropdown-link">
                操作<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item v-hasPermi="['carrier:cabinet:bindCamera']" @click.native="openCamera(scope.row)"  icon="el-icon-video-camera-solid">关联摄像头</el-dropdown-item>
                <el-dropdown-item  v-hasPermi="['carrier:cabinet:cabinetInfo']"  @click.native="handDetails(scope.row)"  icon="el-icon-info">柜格详情</el-dropdown-item>
                <el-dropdown-item @click.native="onSiteMonitoringAll(scope.row)" v-hasPermi="['carrier:cabinet:stocking']" icon="el-icon-search">柜组盘点</el-dropdown-item>
                <el-dropdown-item @click.native="siteMonitoringOnTime(scope.row)" v-hasPermi="['carrier:cabinet:stockingTask']" icon="el-icon-info">定时盘点设置</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
         
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改在位柜对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="70%" append-to-body>
      <el-row :gutter="10">
        <el-form class="class_form" ref="form" :model="form" :rules="rules" label-width="130px" :inline="true">
          <el-col :span="8">
            <el-form-item label="连接状态" prop="connectStatus" v-if="dialogEdit">
              <el-select v-model="form.status" placeholder="请选择状态">
                <el-option v-for="item in connectStatus" :key="item.dictValue" :label="item.dictLabel"
                  :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="设备启用状态" prop="status">
              <el-switch class="switch" v-model="form.connectStatus" active-color="#13ce66" inactive-color="#eaecf0"
                :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="ip地址" prop="ipAddress">
              <el-input v-model="form.ipAddress" placeholder="请输入ip地址" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="柜组名称" prop="cabinetName">
              <el-input v-model="form.cabinetName" placeholder="请输入柜组名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="放置地点" prop="placement">
              <el-input v-model="form.placement" placeholder="请输入放置地点" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="柜格数" prop="cellCount">
              <el-input v-model="form.cellCount" placeholder="请输入柜格数" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="区域" prop="locationIds">
              <el-cascader v-model="form.locationIds" :options="areaOptions" @change="handleAreaChange"
                :disabled="disabled" :props="{
                  checkStrictly: true,
                  label: 'regionName',
                  value: 'id',
                }" clearable></el-cascader>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="com口" prop="com">
              <el-input v-model="form.com" placeholder="请输入com口" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开启超时时间(秒)" prop="openOutTime">
              <el-input v-model="form.openOutTime" placeholder="请输入开启超时时间"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最长开门时间(秒)" prop="openMaxTime">
              <el-input v-model="form.openMaxTime" placeholder="请输入最长开门时间"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="mac" prop="mac">
              <el-input v-model="form.mac" placeholder="请输入mac" />
            </el-form-item>
          </el-col>
          <el-col :span="20">
            <el-form-item label="备注" prop="remark">
              <el-input style="width: 450px;" type="textarea" v-model="form.remark" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 关联摄像头 -->
    <el-dialog title="关联摄像头" :visible.sync="dialogVisible" width="45%" @close="cancelBindCamera">
      <el-form :model="cameraForm" inline label-width="80px">
        <el-form-item label="区域">
          <el-cascader v-model="cameraForm.areaId" :options="areaOptions" :props="{
            checkStrictly: true,
            label: 'regionName',
            value: 'id'
          }" @change="areaChange" clearable></el-cascader>
        </el-form-item>

        <el-form-item label="摄像头">
          <el-select v-model="cameraForm.carmeId" @change="cameraChange" placeholder="请选择">
            <el-option v-for="item in cameraOpt" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>

      <el-card style="margin-left: 80px;" v-show="cameraList.length">
        <div slot="header" class="clearfix">
          <span>已选择摄像头</span>
        </div>
        <div style="display: flex;border:1px dashed #DCDFE6 ;flex-flow: row wrap;">
          <p style="display: block;height: 15px; margin: 0;margin-top: 10px;margin-bottom: 10px;color: #606266;margin-left: 10px;"
            v-for="(item, index) in cameraList" :key="index">
            <span style="display: inline-block;line-height: 10px;font-size: 12px;">{{ item.label }}</span>
            <i class="el-icon-circle-close" style="font-size: 12px;cursor: pointer;" @click="cleareCamera(index)"></i>
          </p>
        </div>
        <p style="color:#F56C6C;font-size: 12px;">*修改已选择摄像头，先删除展示框中错误的摄像头，再重新选择</p>
      </el-card>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelBindCamera">取 消</el-button>
        <el-button type="primary" @click="submitBindCamera">提交</el-button>
      </span>
    </el-dialog>
    <!-- 定时盘点任务弹窗-->
    <el-dialog :title="monitoringDialogTitle" :visible.sync="monitoringDialogOpen" @close="cancelCabinetTaskDialog" width="50%" append-to-body>
      <div class="info-box">
        <h3 style="margin-top: 10px; margin-bottom:10px; margin-left:20px">添加定时任务</h3>
        <el-row :gutter="10">
          <el-form class="class_form" ref="cabinetTaskForm" :model="cabinetTaskForm" :rules="cabinetTaskRules"
            label-width="150px" :inline="true">
            <el-col :span="12">
              <el-form-item label="运行时间" prop="pointTime">
                <el-time-picker v-model="cabinetTaskForm.pointTime" format="HH:mm" value-format="HH:mm"
                  :disabled="disabled" placeholder="请选择">
                </el-time-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="是否重复运行" prop="izRepeat">
                <el-select v-model="cabinetTaskForm.izRepeat" placeholder="请选择是否重复">
                  <el-option v-for="item in izRepeatList" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>

            </el-col>
            <el-col :span="24">
              <div style="width: 100%;">
                <el-button type="primary" size="small" @click="submitCabinetTask"
                  style="float:right;margin-right:30px;margin-bottom:10px">确
                  定</el-button>
              </div>
            </el-col>
          </el-form>
        </el-row>
      </div>
      <div :key="'tab1'">
        <el-table :data="cabinetTaskList">
          <el-table-column type="index" label="序号" width="50" />
          <el-table-column label="开始时间" align="center" prop="pointTime" />
          <el-table-column label="是否重复" align="center" prop="izRepeat" >
            <template slot-scope="scope">
              {{ scope.row.izRepeat === 1?'是':'否'}}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center" class-name="small-padding fixed-width">
            <template slot-scope="scope">
            <el-button size="mini" type="text" icon="el-icon-delete" @click="deleteCarrCabinetTaskInfo(scope.row)" >删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="cabinetTaskTotal > 0" :total="cabinetTaskTotal" :page.sync="cabinetTaskForm.pageNum"
          :limit.sync="cabinetTaskForm.pageSize" @pagination="getCabinetTaskList" />
      </div>

      <div slot="footer" class="dialog-footer">
        <el-button @click="cancelCabinetTaskDialog">关 闭</el-button>
      </div>
    </el-dialog>

    <!-- 关联摄像头 -->
    <el-dialog title="盘点日志" :visible.sync="stocktakingDialogOpen" width="80%" @close="colseStocktakingDialog">
      <el-form :model="stocktakingQueryParams" ref="stocktakingForm" inline label-width="80px">

        <el-form-item label="触发类型">
          <el-select v-model="stocktakingQueryParams.triggerType" placeholder="请选择是否重复">
            <el-option v-for="item in triggerList" :key="item.dictValue" :label="item.dictLabel"
              :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item> 
        <el-form-item label="盘点类型">
          <el-select v-model="stocktakingQueryParams.monitorType" placeholder="请选择是否重复">
            <el-option v-for="item in monitorList" :key="item.dictValue" :label="item.dictLabel"
              :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item> 
        
        <el-form-item label="柜组名称">
          <el-input v-model="stocktakingQueryParams.cabinetName" placeholder="请输入柜组名称"></el-input>
        </el-form-item> 

        <el-form-item label="柜格编号">
          <el-input v-model="stocktakingQueryParams.cabinetItemCode" placeholder="请输入柜格编号"></el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleStocktakingQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetStocktakingQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-card style="margin-left: 10px;">
        <el-table :data="stocktakingList" height="400" >
          <el-table-column type="index" label="序号" width="50" />
          <el-table-column label="触发类型" align="center" prop="triggerType" >
             <template slot-scope="scope">
            {{ scope.row.triggerType === '1'?'手动盘点':'定时盘点'}}
          </template>
        </el-table-column>
          <el-table-column label="盘点类型" align="center" prop="monitorType" >
            <template slot-scope="scope">
              {{ scope.row.monitorType === '2'?'柜格盘点':'柜组盘点'}}
            </template>
          </el-table-column>
          <el-table-column label="柜组名称" align="center" prop="cabinetName" />
          <el-table-column label="柜格名称" align="center" prop="cabinetItemCode" />
          <el-table-column label="盘点时间" align="center" prop="createTime" />
          
          <el-table-column label="操作" width="150" align="center" class-name="small-padding fixed-width">
            <template slot-scope="scope">
            <el-button size="mini" type="text" icon="el-icon-info" @click="getStocktakingListInfo(scope.row)" >盘点详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="stocktakingTotal > 0" :total="stocktakingTotal" :page.sync="stocktakingQueryParams.pageNum"
          :limit.sync="stocktakingQueryParams.pageSize" @pagination="getStocktakingList" />
      </el-card>
      <span slot="footer" class="dialog-footer">
        <el-button @click="colseStocktakingDialog">关 闭</el-button>
      </span>
      
      
    </el-dialog>

    <el-dialog title="盘点日志详情" :visible.sync="stocktakingDetailsOpen" width="80%" @close="closeStocktakingDetail" style="z-index: 999;">
      <el-card style="margin-left: 10px; width: calc(100% - 10px);">
        <h3>盘点任务信息</h3>
        <el-descriptions :column="2" size="medium">
          <el-descriptions-item label="柜组名称">{{ stocktaking.cabinetName }}</el-descriptions-item>
          <el-descriptions-item label="触发类型">{{ stocktaking.triggerType === 2?'手动盘点':'定时盘点' }}</el-descriptions-item>
          <el-descriptions-item label="盘点时间">{{ stocktaking.createTime }}</el-descriptions-item>
          <el-descriptions-item label="盘点类型">{{ stocktaking.monitorType === 1?'柜格盘点':'柜组盘点' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <div style="display: flex; margin-top:20px; margin-bottom:20px;"> 
        <el-card style="margin-left: 10px; width: calc(50% - 10px);">
          <h3>历史记录</h3>
          <el-table :data="cabinetHistoryDetails" height="300" >
            <el-table-column type="index" label="序号" width="50" />
            <el-table-column label="名称" align="center" prop="name" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="载体编号" align="center" prop="number" />
            <el-table-column label="柜组名称" align="center" prop="cabinetGroupName" />
            <el-table-column label="柜格序号" align="center" prop="cabinetCellStorageNumber" />
          </el-table>
        </el-card>
        <el-card style="margin-left: 10px; width: calc(50% - 10px);">
          <h3>监测结果</h3>
          <el-table :data="checkInfo" height="300" >
            <el-table-column type="index" label="序号" width="50" />
            <el-table-column label="名称" align="center" prop="name" />
            <el-table-column label="载体类型" align="center" prop="typeName" />
            <el-table-column label="载体编号" align="center" prop="number" />
            <el-table-column label="柜组名称" align="center" prop="cabinetGroupName" />
            <el-table-column label="柜格序号" align="center" prop="cabinetCellStorageNumber" />
          </el-table>
        </el-card>
      </div>
      <div v-if="errorInfoDetails && errorInfoDetails.length > 0 ">
        <el-card style="margin-left: 10px;" >
        <h3>错误信息</h3>
        <el-table :data="errorInfoDetails" height="300" >
          <el-table-column type="index" label="序号" width="50" />
          <el-table-column label="名称" align="center" prop="carrierName" />
          <el-table-column label="载体类型" align="center" prop="typeName" />
          <el-table-column label="载体编号" align="center" prop="carrierNumber" />
          <el-table-column label="错误信息" align="center" prop="info" />
        </el-table>
        </el-card>
      </div>
      
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeStocktakingDetail">关 闭</el-button>
      </span>
      
      
    </el-dialog>





  </div>
</template>

<script>
import {
  listCabinet, getCabinet, delCabinet, addCabinet,
  updateCabinet, selectLocationCameraList,
  getCameraListByCabinetId, connectionCamera
} from "@/api/carrier/cabinet";

import { cabinetDetection, carrCabinetTask, addCarrCabinetTask, deleteCarrCabinetTask,getCabinetCheckInfoList } from "@/api/carrier/CabinetItem";
import { listData } from "@/api/system/dict/data";
import { listLocation } from "@/api/carrier/location";
import { getParentsById } from "@/utils/ruoyi.js";


export default {
  name: "Cabinet",
  data() {
    let validateOpenMaxTime = (rule, value, callback) => {
      let reg = /^\d+$/;
      if (!value) {
        callback(new Error('最长开门时间不能为空'));
      } else if (!reg.test(value)) {
        callback(new Error('最长开门时间必须为整数'));
      } else {
        callback();
      }
    }
    let validateOpenOutTime = (rule, value, callback) => {
      let reg = /^\d+$/;
      if (!value) {
        callback(new Error('开启超时时间不能为空'));
      } else if (!reg.test(value)) {
        callback(new Error('开启超时时间必须为整数'));
      } else {
        callback();
      }
    }
    let validateCellCount = (rule, value, callback) => {
      let reg = /^\d+$/;
      if (!value) {
        callback(new Error('柜格数不能为空'));
      } else if (!reg.test(value)) {
        callback(new Error('柜格数必须为整数'));
      } else {
        callback();
      }
    }
    return {
      isExpandAll: true,
      cameraList: [],
      cameraOpt: [],
      cameraForm: {},
      dialogVisible: false,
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
      // 总条数
      total: 0,
      // 在位柜表格数据
      cabinetList: [],
      cabinetTaskList: [],
      izRepeatList: [
        {
          dictLabel: '是',
          dictValue: '1',
        },
        {
          dictLabel: '否',
          dictValue: '0',
        }
      ],
      cabinetTaskForm: {
        pointTime: '',
        izRepeat: '',
        cabinetId: '',
        cabinetName: '',
        pageSize: 10,
        pageNum: 1
      },
      stocktakingDialogOpen:false,
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      dialogEdit: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        status: null,
        connectStatus: null,
        statusName: null,
        ipAddress: null,
        cabinetName: null,
        placement: null,
        cellCount: null,
        com: null,
        openOutTime: null,
        openMaxTime: null,
        mac: null,
      },
      disabled: false,
      areaOptions: [],
      locationOptions: [],
      connectStatus: [],
      deviceStatus: [],
      stocktakingQueryParams: {
        pageNum: 1,
        pageSize: 10,
        triggerType:undefined,
        monitorType:undefined,
        cabinetName:undefined,
        cabinetItemCode:undefined,
        createBy:this.$store.getters.userId
      },
      stocktakingTotal:0,
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        connectStatus: [
          { required: true, message: "连接状态不能为空", trigger: "change" }
        ],
        status: [
          { required: true, message: "启用状态不能为空", trigger: "change" }
        ],
        ipAddress: [
          { required: true, message: "ip地址不能为空", trigger: "blur" }
        ],
        cabinetName: [
          { required: true, message: "柜组名称不能为空", trigger: "blur" }
        ],
        locationIds: [
          { required: true, message: "区域不能为空", trigger: "change" }
        ],
        placement: [
          { required: true, message: "放置地点不能为空", trigger: "blur" }
        ],
        cellCount: [
          { required: true, validator: validateCellCount, trigger: "blur" }
        ],
        com: [
          { required: true, message: "com口不能为空", trigger: "blur" }
        ],
        openOutTime: [
          { required: true, validator: validateOpenOutTime, trigger: "blur" }
        ],
        openMaxTime: [
          { required: true, validator: validateOpenMaxTime, trigger: "blur" }
        ],
        mac: [
          { required: true, message: "mac不能为空", trigger: "blur" }
        ],
      },
      cabinetTaskRules: {
        pointTime: [
          { required: true, message: "运行时间不可为空", trigger: "change" }
        ],
        izRepeat: [
          { required: true, message: "是否重复状态不可为空", trigger: "change" }
        ],

      },
      columns: [
        { label: '柜组名称', prop: 'cabinetName' },
        { label: 'ip地址', prop: 'ipAddress' },
        {
          label: '连接状态', prop: 'status', formatter: (row) => {
            return this.connectStatus.find(item => item.dictValue == row.status)?.dictLabel || ''
          }
        },
        {
          label: '启用状态', prop: 'connectStatus', formatter: (row) => {
            return this.deviceStatus.find(item => item.dictValue == row.status)?.dictLabel || ''
          }
        },
        { label: '放置地点', prop: 'placement' },
        { label: '柜格数', prop: 'cellCount' },
        { label: '区域', prop: 'locationName' },
        { label: 'com口', prop: 'com' },
        { label: 'mac', prop: 'mac' },
        { label: '开启超时时间', prop: 'openOutTime' },
        { label: '最长开门时间', prop: 'openMaxTime' },
        { label: '备注', prop: 'remark' },
      ],
      smallTree: [],
      monitoringDialogOpen: false,
      cabinetTaskTotal: 0,
      monitoringDialogTitle: '',
      stocktakingList:[],
      triggerList:[{
          dictLabel: '手动盘点',
          dictValue: '1',
        },
        {
          dictLabel: '定时盘点',
          dictValue: '2',
        }],
      monitorList:[{
          dictLabel: '柜格盘点',
          dictValue: '1',
        },
        {
          dictLabel: '柜组盘点',
          dictValue: '2',
        }],
        stocktakingDetailsOpen:false,
        cabinetHistoryDetails:[],
        errorInfoDetails:[],
        checkInfo:[],
        stocktaking:{},
    };
   
  },
  async created() {
    await this.getlistLocation()
    this.getList();
    this.connectStatus = await this.getlistData('connect_status')
    this.deviceStatus = await this.getlistData('device_status')
  },
  methods: {
    submitBindCamera() {
      this.$confirm('是都确认绑定摄像头?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {

        let data = {
          cabinetId: this.cameraForm.cabinetId,
          cameraIdList: this.cameraList.map(item => {
            return item.cameraId
          })
        }

        this.postConnectionCamera(data)
      })
    },
    postConnectionCamera(data) {
      connectionCamera(data).then(res => {
        if (res.code == 200 && res.data === true) {
          this.$message({
            type: 'success',
            message: '绑定成功!'
          });
          this.cancelBindCamera()
        }
      })
    },
    onSiteMonitoringAll(row) {
      let id = row.id
      cabinetDetection(id).then(res => {
        this.$message({
            type: 'success',
            message: '柜组盘点任务已下发!'
          });

      })
    },
    cancelBindCamera() {
      this.dialogVisible = false
      this.cameraForm = {}
      this.cameraList = []
      this.cameraOpt = []
    },
    cameraChange(e) {
      let areaStr = this.cameraForm.areaId.map(item => {
        let arrayFindIndex = this.smallTree.findIndex(it => {
          return item == it.id
        }
        )
        if (arrayFindIndex != -1) {
          return this.smallTree[arrayFindIndex].regionName
        }
      })
      let cameraStr = this.cameraOpt.find(item => {
        return item.id == this.cameraForm.carmeId
      })
      let str = [...areaStr, cameraStr.name].join("/")
      this.cameraList.push({
        label: str,
        cameraId: this.cameraForm.carmeId
      })
    },
    getCabinetTaskList() {
      let obj = {
        pageNum: this.cabinetTaskForm.pageNum,
        pageSize: this.cabinetTaskForm.pageSize,
        cabinetId: this.cabinetTaskForm.cabinetId
      }
      carrCabinetTask(obj).then(res => {
        if (res) {
          this.cabinetTaskTotal = res.total
          this.cabinetTaskList = res.rows
        }
      })
    },
    submitCabinetTask() {
      this.$refs["cabinetTaskForm"].validate(valid => {
        if (valid) {
          let obj = {
            pointTime: this.cabinetTaskForm.pointTime,
            izRepeat: this.cabinetTaskForm.izRepeat,
            cabinetId: this.cabinetTaskForm.cabinetId,
            cabinetName: this.cabinetTaskForm.cabinetName,
          }
          addCarrCabinetTask(obj).then(res => {
            if (res) {
              if (res.code === 200) {
                this.$message({
                  type: 'success',
                  message: '新增定时任务成功!'
                })
              }
              this.getCabinetTaskList()
            }
          })
        }
      });
    },

    deleteCarrCabinetTaskInfo(row) {
      let ids = []
      ids.push(row.id)
      deleteCarrCabinetTask(ids).then(res => {
        if (res) {
          this.$message({
            type: 'success',
            message: '删除定时任务成功!'
          })
          this.getCabinetTaskList()
        }
      })
    },
    cancelCabinetTaskDialog() {
      this.cabinetTaskForm = {
        pointTime: '',
        izRepeat: '',
        cabinetId: '',
        cabinetName: '',
        pageNum: 1,
        pageSize: 10
      }
      this.monitoringDialogOpen = false;
      this.cabinetTaskList = []
    },
    cancelCabinetTask() {

    },
    areaChange(e) {
      if ((Array.isArray(e) && !e.length) || !Array.isArray(e)) {
        this.cameraList = []
        this.cameraForm.carmeId = ""
      } else {
        this.getSelectLocationCameraList(e[e.length - 1])
      }
    },
    getSelectLocationCameraList(id) {
      selectLocationCameraList(id).then(res => {
        this.cameraOpt = res.data
      })
    },
    cleareCamera(e) {
      this.cameraList.splice(e, 1)
      this.cameraForm.carmeId = ""
    },
    openCamera(e) {
      this.dialogVisible = true
      this.getCameraListByCabinetIds(e)
    },
    getCameraListByCabinetIds(e = {}) {
      this.cameraForm.cabinetId = e.id
      this.cameraForm.areaId = getParentsById(this.areaOptions, e.locationId, 'id')
      this.getSelectLocationCameraList(this.cameraForm.areaId[this.cameraForm.areaId.length - 1])
      getCameraListByCabinetId(e.id).then(res => {
        if (res.data.length) {
          this.cameraList = res.data.map(item => {
            return {
              label: `${item.locationName}/${item.name}`,
              cameraId: item.id
            }
          })
        } else {
          this.cameraList = []
        }
      })
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows || []
    },
    /** 查询在位柜列表 */
    getList() {
      this.loading = true;
      listCabinet(this.queryParams).then(response => {
        this.cabinetList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.dialogEdit = false
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        status: null,
        connectStatus: null,
        ipAddress: null,
        cabinetName: null,
        placement: null,
        cellCount: null,
        remark: null,
        createTime: null,
        createBy: null,
        locationIds: [],
        locationId: null,
        updateTime: null,
        updateBy: null,
        com: null,
        openOutTime: null,
        openMaxTime: null,
        mac: null,
        tenantId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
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
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加在位柜";
    },
    siteMonitoringOnTime(row) {
      this.monitoringDialogTitle = '定时任务设置'
      this.cabinetTaskForm = {
        cabinetId: row.id,
        cabinetName: row.cabinetName,
        pageNum: 1,
        pageSize: 10
      }
      this.getCabinetTaskList();
      this.monitoringDialogOpen = true
      this.resetForm("cabinetTaskForm");
    
    },
    /** 修改按钮操作 */
    handleUpdate(row, type) {
      this.dialogEdit = true
      this.reset();
      const id = row.id || this.ids
      getCabinet(id).then(response => {
        response.data.connectStatus = response.data.connectStatus.toString()
        response.data.locationIds = getParentsById(this.areaOptions, response.data.locationId, 'id') || []
        this.form = response.data;
        this.open = true;
        this.title = "修改在位柜";
      });
    },
    async getlistLocation() {
      let res = await listLocation()
      this.locationOptions = res.rows || []
      this.smallTree = res.rows
      this.areaOptions = this.handleTree(res.rows);
    },
    handleAreaChange(value) {
      if (value) {
        this.form.locationId = value[value.length - 1]
      }
    },

    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCabinet(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCabinet(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function () {
        return delCabinet(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/cabinet/export', {
        ...this.queryParams
      }, `cabinet_${new Date().getTime()}.xlsx`)
    },

    handDetails(row) {
      this.$router.push({
        path: 'CabinetItem',
        query: {
          id: row.id
        }
      })
    },
    openStocktakingDialog(){
      this.stocktakingList = [],
      this.stocktakingDialogOpen = true,
      this.getStocktakingList();
    },
    colseStocktakingDialog(){
      this.stocktakingDialogOpen = false
      this.stocktakingQueryParams= {
        pageNum: 1,
        pageSize: 10,
        triggerType:undefined,
        monitorType:undefined,
        cabinetName:undefined,
        cabinetItemCode:undefined,
      }
      this.resetForm("stocktakingForm");
    },
    handleStocktakingQuery(){
      this.getStocktakingList();
    },
    resetStocktakingQuery(){
      this.stocktakingQueryParams= {
        pageNum: 1,
        pageSize: 10,
        triggerType:undefined,
        monitorType:undefined,
        cabinetName:undefined,
        cabinetItemCode:undefined,
        createBy:this.$store.getters.userId
      }
      this.getStocktakingList();
    },
    getStocktakingList(){
      console.log(this.stocktakingQueryParams)
      getCabinetCheckInfoList(this.stocktakingQueryParams).then(res => {
        if(res) {
          this.stocktakingList = res.rows
          this.stocktakingTotal = res.total
        }
      })
    },
    
    getStocktakingListInfo(row){
      console.log(row)
      let cabinetHistoryDetails = JSON.parse(row.cabinetHistoryDetails);
      let errorInfoDetails = JSON.parse(row.errorInfoDetails);
      let checkInfo = JSON.parse(row.checkInfo);

      console.log(cabinetHistoryDetails,errorInfoDetails,checkInfo)

      this.cabinetHistoryDetails = cabinetHistoryDetails;
      this.checkInfo = checkInfo;
      this.errorInfoDetails = errorInfoDetails;
      this.stocktakingDetailsOpen = true;
      this.stocktaking = row
    },

    closeStocktakingDetail(){
      this.stocktaking = {}
      this.cabinetHistoryDetails = [];
      this.checkInfo = [];
      this.errorInfoDetails = [];
      this.stocktakingDetailsOpen = false;
    }

  }
};
</script>
<style lang="scss" scoped>
.info-box {
  border: 1px solid rgb(220, 223, 230);
  border-radius: 5px;
  padding-top: 10px;
  background-color: rgba(220, 223, 230, 0.20);
  margin-bottom: 15px;
}

input[aria-hidden=true] {
  display: none !important;
}

::v-deep.switch {
  .el-switch__label {
    position: absolute;
    display: none;
    color: #fff;
  }

  .el-switch__label--right {
    z-index: 1;
    right: 22px;
  }

  .el-switch__label--left {
    z-index: 1;
    left: 22px;
  }

  .el-switch__label.is-active {
    display: block;
  }

  .el-switch__core {
    width: 60px !important;
  }
}
</style>
