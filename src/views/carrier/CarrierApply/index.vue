<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="70px">
      <el-form-item label="载体名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入载体名称" clearable />
      </el-form-item>
      <!-- <el-form-item label="rfid" prop="rfid">
        <el-input
          v-model="queryParams.rfid"
          placeholder="请输rfid信息"
          clearable
        />
      </el-form-item> -->
      <el-form-item label="载体编号" prop="number">
        <el-input v-model="queryParams.number" placeholder="请输入载体编号信息" clearable />
      </el-form-item>

      <el-form-item label="载体类型" prop="type">
        <el-select placeholder="请选择载体类型" v-model="queryParams.type" clearable>
          <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="密级" prop="securityLevel">
        <el-select placeholder="请选择密级" v-model="queryParams.securityLevel" :disabled="disabled" clearable>
          <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="date">
        <el-date-picker v-model="queryParams.date" type="datetimerange" range-separator="至"
          value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['carrier:carrierApply:add']">新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['carrier:CarrierInfo:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['carrier:CarrierInfo:remove']"
        >批量删除</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button type="warning" plain icon="el-icon-upload2" size="mini" v-hasPermi="['carrier:carrierApply:import']"
          @click="handleImport">导入</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:CarrierInfo:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CarrierInfoList" @selection-change="handleSelectionChange">
      <el-table-column type="index" label="唯一标识" width="85" align="center" />
      <el-table-column label="载体名称" align="center" prop="name" show-overflow-tooltip>
        <template slot-scope="scope">
          <div style="max-height: 40px;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">{{ scope.row.name
          }}</div>
        </template>
      </el-table-column>
      <el-table-column label="载体编号" align="center" prop="number" />
      <!-- <el-table-column label="rfid" align="center" prop="rfid" width="260"/> -->
      <el-table-column label="责任人" align="center" prop="responsiblePerson" />
      <el-table-column label="载体类型" align="center" prop="typeName" />
      <el-table-column label="密级" align="center" prop="securityLevelName" />
      <el-table-column label="状态" align="center" prop="applyStatus">
        <!-- <template slot-scope="{row}">
          <div>{{ row.applyStatus == -1? '已撤销' : row.applyStatus == 0? '审批中' : row.applyStatus == 1? '审批通过' : row.applyStatus == 2? '驳回' : '草稿'}}</div>
        </template> -->
        <template slot-scope="scope">
          <dict-tag :options="dict.type.order_apply_status" :value="scope.row.applyStatus" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" v-if="scope.row.applyStatus == 0"
            @click="handleWithdraw(scope.row)">撤回</el-button>
          <el-button size="mini" type="text" v-if="scope.row.applyStatus == -1"
            @click="handleUpdate(scope.row, 'onceMore')">再次提交</el-button>
          <el-button size="mini" type="text" @click="handleUpdate(scope.row, 'edit')"
            v-hasPermi="['carrier:carrierApply:edit']" v-if="scope.row.applyStatus == null">修改</el-button>
          <el-button size="mini" type="text" @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:carrierApply:remove']" v-if="scope.row.status == null">删除</el-button>
          <el-button size="mini" type="text" v-if="scope.row.applyStatus !== null"
            @click="handleApprove(scope.row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改载体信息对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="75%" :before-close="closeDialog" append-to-body>
      <el-form class="class_form" ref="form" :model="form" :rules="rules" label-width="140px" :inline="true">
        <h3 style="margin-top:0px;">基础信息</h3>
        <el-row :gutter="20">
          <el-col :span="24" class="info-box">
            <el-col :span="8">
              <el-form-item label="载体名称" prop="name">
                <el-input v-model="form.name" :disabled="disabled" placeholder="请输入载体名称" />
              </el-form-item>
            </el-col>
            <!--        <el-form-item label="rfid编码" prop="rfid">-->
            <!--          <el-input v-model="form.rfid" :disabled="disabled" placeholder="请输入rfid编码" />-->
            <!--        </el-form-item>-->
            <!--        <el-form-item label="载体编号" prop="number">-->
            <!--          <el-input v-model="form.number" :disabled="disabled" placeholder="请输入载体编号" />-->
            <!--        </el-form-item>-->

            <el-col :span="8">
              <el-form-item label="载体类型" prop="type">
                <el-select placeholder="请选择载体类型" v-model="form.type" @change="selectTypeChange" :disabled="disabled"
                  clearable>
                  <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <!--        <el-form-item label="唯一码" prop="uniqueCode">-->
            <!--          <el-input v-model="form.uniqueCode" :disabled="disabled" placeholder="请输入唯一码" />-->
            <!--        </el-form-item>-->
            <el-col :span="8">
              <el-form-item label="载体序列号" prop="deviceSerialNumber">
                <el-input v-model="form.deviceSerialNumber" :disabled="disabled" placeholder="请输入载体序列号" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="文号" prop="documentNumber">
                <el-input v-model="form.documentNumber" :disabled="disabled" placeholder="请输入文号" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="部门" prop="departmentId">
                <el-cascader v-model="form.departmentId" :options="departOptions" @change="departChange"
                  :disabled="disabled" :props="{
                    checkStrictly: true,
                    label: 'label',
                    value: 'id',
                  }" clearable></el-cascader>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="负责人" prop="responsiblePersonId">
                <el-select filterable placeholder="请选择负责人" v-model="form.responsiblePersonId" @change="selectUserChange"
                  :disabled="disabled" clearable>
                  <el-option v-for="item in seletUser" :key="item.userId" :label="item.copyUserName"
                    :value="item.userId">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="当前持有者" prop="holderNameId">
                <el-select filterable placeholder="请选择持有者" v-model="form.holderNameId" @change="holderNameChange"
                  :disabled="disabled" clearable>
                  <el-option v-for="item in seletUser" :key="item.userId" :label="item.copyUserName"
                    :value="item.userId">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="所在区域" prop="locationIds">
                <el-cascader ref="locationIds-cascader" v-model="form.locationId" :options="areaOptions"
                  @change="handleAreaChange" :disabled="disabled" :props="{
                    checkStrictly: true,
                    label: 'regionName',
                    value: 'id',
                  }" clearable></el-cascader>

              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="存放柜子" prop="cabinetGroupIdList">
                <el-cascader v-model="form.cabinetGroupIdList" :disabled="disabled" :options="cabinetList" :props="{
                  children: 'cabinetItemVoList',
                  label: 'cabinetName',
                  value: 'id',
                }"></el-cascader>
                <!-- <el-input v-model="form.cabinetGroupName" :disabled="disabled" placeholder="请选择存放柜子" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="17">
              <el-form-item label="备注" prop="remark" class="remark-content">
                <el-input v-model="form.remark" :disabled="disabled" type="textarea" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-col>
          <h3>保密信息</h3>
          <el-col :span="24" class="info-box">
            <el-col :span="24">
              <el-form-item label="密级" prop="securityLevel">
                <el-select placeholder="请选择密级" v-model="form.securityLevel" @change="selectChange" :disabled="disabled"
                  clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <!-- <el-form-item label="所属单位" prop="companyId">
            <el-select placeholder="请选择所属单位" v-model="form.companyId" :disabled="disabled" @change="companyChange"
              clearable>
              <el-option v-for="item in deptOptions" :key="item.id" :label="item.label" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item> -->
           
            <el-col :span="8">
              <el-form-item label="保密期限截止日期" prop="secrecyEndTime">
                <el-date-picker clearable v-model="form.secrecyEndTime" @change="secrecyEndTimeChange" type="date"
                  value-format="yyyy-MM-dd" :disabled="disabled" :picker-options="pickerOptions" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="保密期限(天)" prop="secrecyPeriod">
                <el-input v-model="form.secrecyPeriod" disabled placeholder="请输入保密期限(天)" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="载体产生时间" prop="produceTime">
                <el-date-picker clearable v-model="form.produceTime" type="date" value-format="yyyy-MM-dd"
                  @change="produceTimeChange" :disabled="disabled" :picker-options="pickerStartDate" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="使用寿命截至时间" prop="produceEndTime">
                <el-date-picker clearable v-model="form.produceEndTime" type="date" value-format="yyyy-MM-dd"
                  @change="produceEndTimeChange" :disabled="disabled" :picker-options="pickerEndDate" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="使用寿命" prop="usefulLife">
                <el-input v-model="form.usefulLife" disabled placeholder="请输入使用寿命(天)" />
              </el-form-item>
            </el-col>
          </el-col>
        </el-row>
      </el-form>
      <h3 style="margin-top: 0px;">知悉范围</h3>
      <div>
        <el-row :gutter="20">
          <!--部门数据-->
          <el-col :span="4" :xs="24">
            <div class="left-tree">
              <div class="head-container">
                <el-input v-model="deptName" placeholder="请输入部门名称" clearable size="small" prefix-icon="el-icon-search"
                  style="margin-bottom: 20px" />
              </div>
              <div class="detp-tree">
                <el-tree :data="deptOptions" :props="defaultProps" :expand-on-click-node="false"
                  :filter-node-method="filterNode" ref="tree" node-key="id" highlight-current
                  @node-click="handleNodeClick" />
              </div>
            </div>
          </el-col>
          <!--用户数据-->
          <el-col :span="20" :xs="24">
            <el-form :model="userParams" ref="userForm" size="small" :inline="true" v-show="showSearch"
              label-width="68px">
              <el-form-item label="账号" prop="userName">
                <el-input v-model="userParams.userName" placeholder="请输入用户名称" clearable style="width: 240px"
                  @keyup.enter.native="deptQuery" />
              </el-form-item>
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="userParams.nickName" placeholder="请输入用户姓名" clearable style="width: 240px"
                @keyup.enter.native="deptQuery" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="el-icon-search" size="mini" @click="deptQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="deptReset('curr')">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table v-loading="loading" row-key="userId" height="280" ref="userTable" :data="userList"
              @selection-change="selectionUserChange">
              <el-table-column :reserve-selection="true" type="selection" :selectable="checkSelectable" width="50"
                align="center" />
              <el-table-column label="用户编号" align="center" key="userId" prop="userId" v-if="columns[0].visible" />
              <el-table-column label="账号" align="center" key="userName" prop="userName" v-if="columns[1].visible"
                :show-overflow-tooltip="true" />
              <el-table-column label="姓名" align="center" key="nickName" prop="nickName" v-if="columns[2].visible"
                :show-overflow-tooltip="true" />
              <el-table-column label="单位部门" align="center" key="deptName" prop="dept.deptName" v-if="columns[3].visible"
                :show-overflow-tooltip="true" />
              <el-table-column label="手机号码" align="center" key="phonenumber" prop="phonenumber"
                v-if="columns[4].visible" width="120" />
              <el-table-column label="状态" align="center" key="status" v-if="columns[5].visible">
                <template slot-scope="scope">
                  <div>{{ scope.row.status === "0" ? "启用" : "停用" }}</div>
                </template>
              </el-table-column>
              <el-table-column label="创建时间" align="center" prop="createTime" width="160">
              </el-table-column>
            </el-table>
            <pagination v-show="userPages.total > 0" :total="userPages.total" :page.sync="userPages.pageNum"
              :limit.sync="userPages.pageSize" @pagination="getuserList()" />
          </el-col>
        </el-row>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-if="!disabled">提交</el-button>
        <el-button @click="closeDialog">取消</el-button>
      </div>
    </el-dialog>

    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers" :action="upload.url"
        :disabled="upload.isUploading" :before-remove="beforeRemove" :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess" :on-error="handleOnError" :file-list="upload.fileList" :auto-upload="false">
        <el-button size="small" type="primary">点击上传</el-button>
        <div class="el-upload__tip" slot="tip">
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
            @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="upload.open = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import { listData } from "@/api/system/dict/data";
import { listUser, deptTreeSelect } from "@/api/system/user";
import { listCarrierInfo, getCheckinList, getCarrierInfo, getCarrierCheckin, postExamineWithdraw, delCarrierInfo, addCarrierInfo, updateCarrierInfo, getSelectCarrCabinet } from "@/api/carrier/CarrierInfo";
import { updateCheckin } from "@/api/carrier/checkin";
import { listDept } from "@/api/system/dept";
import { getDays } from "@/utils/index";
import { listLocation } from "@/api/carrier/location";

export default {
  name: "CarrierApply",
  dicts: ['sys_normal_disable', 'sys_user_sex', 'order_apply_status'],
  data() {
    let validareCode = (rule, value, callback) => {
      let regex = /^[^\u4e00-\u9fa5]+$/;
      if (!value) callback(new Error("请输入载体编号"));
      if (!regex.test(value)) {
        callback(new Error("载体编号不能含中文"));
      } else {
        callback();
      }
    };
    // let validarerfid = (rule, value, callback) => {
    //   let regex = /^[^\u4e00-\u9fa5]+$/;
    //   if(!value) callback(new Error("请输入rfid编码"));
    //   if (!regex.test(value)) {
    //     callback(new Error("请输入正确的rfid编码"));
    //   } else {
    //     callback();
    //   }
    // };
    let validateUniqueCode = (rule, value, callback) => {
      let regex = /^[^\u4e00-\u9fa5]+$/;
      // if(!value) callback(new Error("请输入唯一码"));
      if (!regex.test(value)) {
        callback(new Error("唯一码不能含中文"));
      } else {
        callback();
      }
    };
    let validareCodeCeviceSerial = (rule, value, callback) => {
      let regex = /^[^\u4e00-\u9fa5]+$/;
      if (!value) callback(new Error("请输入设备序列号"));
      if (!regex.test(value)) {
        callback(new Error("设备序列号不能含中文"));
      } else {
        callback();
      }
    };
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
      // 总条数
      total: 0,
      // 载体信息表格数据
      CarrierInfoList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      carrierOptions: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        number: null,
        // rfid: null,
        type: null,
        securityLevel: null,
        date: [],
      },
      disabled: false,
      // 表单参数
      form: {
        cabinetGroupName: '',
        deviceSerialNumber: '',
        documentNumber: '',
        departmentId: '',
        departmentName: '',
        uniqueCode: '',
        name: '',
        number: '',
        rfid: '',
        remark: '',
        responsiblePerson: '',
        responsiblePersonId: '',
        secrecyPeriod: '',
        securityLevel: '',
        securityLevelName: '',
        // companyId: '',
        companyName: '',
        type: '',
        typeName: '',
        usefulLife: '',
        holderNameId: '',
        holderName: '',
        produceEndTime: '',
        produceTime: '',
        secrecyEndTime: '',
        cabinetGroupIdList: [],
        locationId: undefined,
        locationShow: ''
      },
      secrecyLevel: [],
      deptOptions: [],
      defaultProps: {
        children: "children",
        label: "label"
      },
      deptName: '',
      userList: [],
      seletUser: [],
      scopeUserList: [],
      cabinetList: [],
      companyOptions: [],
      departOptions: [],
      userParams: {
        userName: undefined,
        nickName: undefined,
        phonenumber: undefined,
        status: undefined,
        deptId: undefined,
      },
      userPages: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < new Date().getTime() - 86400000;
        }
      },
      pickerStartDate: this.disabledStartDate(),
      pickerEndDate: this.disabledEndDate(),
      columns: [
        { key: 0, label: `用户编号`, visible: true },
        { key: 1, label: `用户名称`, visible: true },
        { key: 2, label: `用户昵称`, visible: true },
        { key: 3, label: `部门`, visible: true },
        { key: 4, label: `手机号码`, visible: true },
        { key: 5, label: `状态`, visible: true },
        { key: 6, label: `创建时间`, visible: true }
      ],
      // 表单校验
      rules: {
        name: [
          { required: true, message: "载体名称不能为空", trigger: "blur" }
        ],
        number: [
          { required: true, validator: validareCode, trigger: "blur" }
        ],
        type: [
          { required: true, message: "载体类型不能为空", trigger: "change" }
        ],
        // rfid: [
        //   { required: true, validator:validarerfid, trigger: "blur" }
        // ],
        responsiblePersonId: [
          { required: true, message: "责任人不能为空", trigger: "change" }
        ],
        cabinetGroupIdList: [
          { required: false, message: "存放柜子不能为空", trigger: "change" }
        ],
        // secrecyPeriod: [
        //   { required: true, message: "密保期限不能为空", trigger: "blur" }
        // ],
        // produceEndTime: [
        //   { required: true, message: " 使用寿命截至时间", trigger: "change" }
        // ],
        // produceTime:[
        //   { required: true, message: "载体产生时间", trigger: "change" }
        // ],
        // secrecyEndTime:[
        //   { required: true, message: "保密期限截止日期", trigger: "change" }
        // ],
        securityLevel: [
          { required: true, message: "密级不能为空", trigger: "change" }
        ],
        // usefulLife:[
        //   { required: true, message: "使用寿命不能为空", trigger: "blur" }
        // ],
        holderNameId: [
          { required: true, message: "当前持有者不能为空", trigger: "chang" }
        ],
        companyId: [
          { required: true, message: "所属单位不能为空", trigger: "chang" }
        ],
        departmentId: [
          { required: true, message: "部门不能为空", trigger: "chang" }
        ],
      },
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        fileList: [],
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/carrier/checkin/importCarrierData"
      },
      locationOptions: [],
      areaOptions: [],
    };
  },
  watch: {
    // 根据名称筛选部门树
    deptName(val) {
      this.$refs.tree.filter(val);
    }
  },
  // activated() {
  //   let params = this.$route.params;
  //   if (params.details) {
  //     this.handleUpdate(params,'view')
  //   }
  // },
  created() {
    this.listData()
    this.getList();
    this.getuserList()
  },
  methods: {
    disabledStartDate() {
      let that = this
      return {
        disabledDate(time) {
          // 年份
          if (that.form.produceEndTime) {
            return time.getTime() > new Date(that.form.produceEndTime).getTime() - 86400000;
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
          if (that.form.produceTime) {
            return time.getTime() < new Date(that.form.produceTime).getTime();
          } else {
            return false
          }
        },
      }
    },
    // 查询字典
    async listData() {
      let res = await listData({ dictType: 'carrier_type' })
      this.carrierOptions = res.rows
      let req = await listData({ dictType: 'secrecy_level' })
      this.secrecyLevel = req.rows
    },
    /** 查询载体信息列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        startTime: this.queryParams.date.length ? this.queryParams.date[0] : '',
        endTime: this.queryParams.date.length ? this.queryParams.date[1] : '',
      }
      getCheckinList(params).then(response => {
        this.CarrierInfoList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    closeDialog() {
      if(this.$refs.userTable) {
        this.$refs.userTable.clearSelection()
      }
      this.deptReset()
      this.reset();
      this.open = false;
    },
    // 表单重置
    reset() {
      this.form = {
        cabinetGroupName: '',
        deviceSerialNumber: '',
        documentNumber: '',
        departmentId: '',
        departmentName: '',
        uniqueCode: '',
        name: '',
        number: '',
        rfid: '',
        responsiblePerson: '',
        responsiblePersonId: '',
        secrecyPeriod: '',
        securityLevel: '',
        securityLevelName: '',
        companyName: '',
        type: '',
        typeName: '',
        usefulLife: '',
        holderNameId: '',
        holderName: '',
        produceEndTime: '',
        produceTime: '',
        secrecyEndTime: '',
        cabinetGroupIdList: [],
        remark: '',
      }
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
    selectUserChange(value) {
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == value).nickName
      this.form.holderNameId = value
      this.form.holderName = this.seletUser.find(e => e.userId == value).nickName
    },
    selectionUserChange(row) {
      this.scopeUserList = row
    },
    checkSelectable() {
      if (this.disabled) {
        return false
      } else {
        return true
      }
    },
    async getSelectCarrCabinet() {
      let res = await getSelectCarrCabinet({ pageNum: 1, pageSize: 9999 })
      return res.rows || []
    },
    // 获取部门
    // async getlistDept() {
    //   let res = await listDept()
    //   if (res.code == 200) {
    //     this.companyOptions = res.data.filter(e => e.parentId == '0')
    //     this.departOptions = res.data.filter(e => e.parentId !== '0')
    //   }
    // },

    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows.map(e => {
        return {
          ...e,
          copyUserName: `${e.nickName} (${e.userName})`
        }
      })
    },
    /** 新增按钮操作 */
    async handleAdd() {
      this.open = true;
      this.disabled = false;
      await this.getlistLocation();
      await this.getlistUser()
      await this.getDeptTree()
      this.cabinetList = await this.getSelectCarrCabinet()
      // await this.getlistDept()

      let userId = this.$store.getters.userId
      this.form.responsiblePersonId = userId
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == userId).nickName

      this.form.holderNameId = userId
      this.form.holderName = this.seletUser.find(e => e.userId == userId).nickName
 
      this.title = "添加载体信息";
    },
    handleWithdraw(row) {
      this.$modal.confirm('是否确认撤销').then(async () => {
        let params = {
          approvalStatus: '-1', //撤回
          businessId: row.id,
          carrierId: row.carrierId,
          instanceId: row.instanceId,
        }
        let res = await postExamineWithdraw(params)
        if (res.code == 200) {
          this.$message.success('撤销成功')
          this.getList()
        }
      })
    },
    /** 修改按钮操作 */
    async handleUpdate(row, type) {
      this.disabled = type === 'view'
      this.reset();
      const id = row.id || this.ids
      this.getDeptTree()
      this.getuserList(9999)
      await this.getlistUser()
      // await this.getlistDept();
      await this.getlistLocation();
      this.cabinetList = await this.getSelectCarrCabinet()
      getCarrierCheckin(id).then(response => {
        let form = response.data;
        if (response.data.cabinetGroupId && response.data.cabinetCellId) {
          form.cabinetGroupIdList = [response.data.cabinetGroupId, response.data.cabinetCellId]
        } else {
          form.cabinetGroupIdList = []
        }
        if (type == 'onceMore') delete form.id
        this.form = form;
        let scopeUserList = response.data.scopeList || []
        this.title = type === 'view' ? '查看载体信息' : "修改载体信息";
        this.open = true;
        this.$nextTick(() => {
          if (scopeUserList.length) {
            this.userList.forEach(item => {
              let idx = scopeUserList.findIndex(e => e.userId == item.userId)
              if (idx > -1) {
                if(this.$refs.userTable) {
                  this.$refs.userTable.toggleRowSelection(item, true)
                 }
              }
            })
          }
        })
      });
    },
    handleApprove(row) {
      this.$router.push({
        name: 'CarrierapplyDateils',
        query: {
          id: row.id,
        }
      })
    },
    /** 查询部门下拉树结构 */
    getDeptTree() {
      deptTreeSelect().then(response => {
        this.deptOptions = response.data;
        console.log(this.deptOptions)
        this.form.companyId = this.deptOptions[0].id

        this.companyChange(this.form.companyId)
      });
    },
    // 筛选节点
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    // 节点单击事件
    handleNodeClick(data) {
      this.userParams.deptId = data.id;
      this.deptQuery();
    },
    /** 搜索按钮操作 */
    deptQuery() {
      this.userPages.pageNum = 1;
      this.getuserList();
    },
    deptReset(refresh) {
      this.resetForm("userForm")
      if (refresh) this.deptQuery()
    },
    getuserList(sizeNum) {
      this.loading = true;
      let { pageNum, pageSize } = this.userPages;
      listUser({ ...this.userParams, pageSize: sizeNum ? sizeNum : pageSize, pageNum }).then(response => {
        this.userList = response.rows;
        this.userPages.total = response.total;
        this.loading = false;
        // if (type && this.scopeUserList.length) {
        //   console.log(this.scopeUserList,'this.scopeUserList=123=23')
        //   this.userList.forEach(item => {
        //     let idx = this.scopeUserList.findIndex(e => e.userId == item.userId)
        //     if (idx > -1) {
        //       this.$refs.userTable.toggleRowSelection(item, true)
        //     }
        //   })
        // }
      }
      );
    },
    selectChange(value) {
      this.form.securityLevelName = this.secrecyLevel.find(item => item.dictValue == value).dictLabel
    },
    selectTypeChange(value) {
      this.form.typeName = this.carrierOptions.find(item => item.dictValue == value).dictLabel
    },
    holderNameChange(value) {
      this.form.holderName = this.seletUser.find(e => e.userId == value).nickName
    },
    companyChange(value) {
      let form = this.deptOptions.find(item => item.id === value)
      if (form) {
        this.form.companyName = form.deptName
        this.departOptions = form.children;
      }
    },

    findItemById(data, id) {
      for (let i = 0; i < data.length; i++) {
        let item = data[i];
        if (item.id === id) {
          return item;
        }
        if (item.children && item.children.length > 0) {
          let result = this.findItemById(item.children, id);
          if (result) {
            return result;
          }
        }
      }
      return null;
    },

    departChange(value) {
     let obj = this.findItemById(this.deptOptions,value[value.length - 1])
      this.form.departmentId = obj.id;
      this.form.departmentName = obj.label

    },
    secrecyEndTimeChange(value) {
      let day = getDays(null, value)
      this.form.secrecyPeriod = day
    },
    produceEndTimeChange(value) {
      if (this.form.produceTime) {
        let day = getDays(this.form.produceTime, value)
        this.form.usefulLife = day
      }
    },
    produceTimeChange(value) {
      if (this.form.produceEndTime) {
        let day = getDays(value, this.form.produceEndTime)
        this.form.usefulLife = day
      }
    },
    /** 提交按钮 */
    submitForm() {
      if (!this.scopeUserList.length) return this.$message.warning('请选择知悉范围')
      let checkedNodes = this.$refs['locationIds-cascader'].getCheckedNodes();
      if (!!checkedNodes && checkedNodes.length > 0) {
        let item = checkedNodes[0];
        this.form.locationShow = item.label;
        while (!!item.parent) {
          item = item.parent;
          this.form.locationShow = item.label + '/' + this.form.locationShow;
        }
      }
      // console.log("locationShow",this.form.locationShow);
      // console.log("locationIds-cascader",checkedNodes);
      this.$refs["form"].validate(valid => {
        if (valid) {
          let cabinetInfo = {}
          let list = this.cabinetList.filter(e => e.id == this.form.cabinetGroupIdList[0])
          if (list.length) {
            this.form.cabinetGroupIdList.forEach(item => { })
            let item = list[0].cabinetItemVoList.find(e => e.id == this.form.cabinetGroupIdList[1])
            cabinetInfo.cabinetGroupId = list[0].id
            cabinetInfo.cabinetGroupName = list[0].cabinetName
            if (item) {
              cabinetInfo.cabinetCellId = item.id
              cabinetInfo.cabinetCellStorageNumber = item.cabinetName
            }
          }
          if (this.form.produceEndTime) {
            this.form.produceEndTime = this.form.produceEndTime + ' 00:00:00'
          }
          if (this.form.produceTime) {
            this.form.produceTime = this.form.produceTime + ' 00:00:00'
          }
          if (this.form.secrecyEndTime) {
            this.form.secrecyEndTime = this.form.secrecyEndTime + ' 00:00:00'
          }
          if (this.form.id != null) {
            let params = {
              ...this.form,
              ...cabinetInfo,
              delScopeList: [],
              addScopeList: [],
            }
            this.scopeUserList.forEach(item => {
              params.addScopeList.push({
                userId: item.userId
              })
            })
            // if (this.form.scopeList) {
            //   this.scopeUserList.forEach(item => {
            //     let row = this.form.scopeList.find(e => e.userId !== item.userId)
            //     if (row) {
            //       params.addScopeList.push({
            //         userId: item.userId,
            //       })
            //     }
            //   })
            //   this.form.scopeList.forEach(item => {
            //     let row = this.scopeUserList.find(e => e.userId == item.userId)
            //     if (!row) {
            //       params.delScopeList.push({id:item.id})
            //     }
            //   })
            // } else {

            // }
            delete params.cabinetGroupIdList
            delete params.scopeList
            delete params.scopeUserList
            updateCarrierInfo(params).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.reset();
              this.open = false;
              this.getList();
            });
          } else {
            let params = {
              ...this.form,
              ...cabinetInfo,
              addScopeList: this.scopeUserList.map(item => {
                return {
                  userId: item.userId
                }
              })
            }
            delete params.cabinetGroupIdList
            addCarrierInfo(params).then(response => {
              if (response.code == 200) {
                this.$modal.msgSuccess("新增成功");
                this.reset();
                this.open = false;
                this.getList();
                //this.$router.push({ path: '/approves/checkinApprove' })
              }

            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除？').then(function () {
        return updateCheckin(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download('carrier/CarrierInfo/importCarrierTemplate', {
      }, `载体信息_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    beforeRemove(file, fileList) {
      return this.$confirm(`确定移除 ${file.name}？`);
    },
    handleOnError(err, file, fileList) {
      console.log(err);
    },
    // 文件上传成功处理
    handleFileSuccess(res, file, fileList) {
      if (res.code !== 200) {
        this.$modal.msgError(res.msg);
        this.$refs.upload.clearFiles();
        this.upload.isUploading = false;
        this.upload.fileList = [];
      } else {
        this.upload.open = false;
        this.upload.fileList = [];
        this.getList();
      }
    },
    // 提交上传文件
    submitFileForm() {
      const uploader = this.$refs.upload;
      if (!uploader.uploadFiles.length) return this.$modal.msgError("请选择文件");
      this.$refs.upload.submit();
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/CarrierInfo/export', {
        ...this.queryParams, carrierIds: this.ids
      }, `载体信息_${new Date().getTime()}.xlsx`)
    },
    /**加载区域信息*/
    async getlistLocation() {
      let res = await listLocation()
      this.locationOptions = res.rows || []
      console.log(res.rows)
      this.areaOptions = this.handleTree(res.rows);
    },
    handleAreaChange(value) {
      if (value) {
        this.form.locationId = value[value.length - 1]
      }
    },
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


.left-tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  .detp-tree {
    flex: 1;
    overflow: auto;
  }
}

.remark-content {
  width: 100%;

  ::v-deep .el-form-item__content {
    width: calc(90% - 140px);
  }
}

::v-deep .el-input {
  width: 100%;
}
</style>
<style lang="scss"></style>
