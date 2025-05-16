<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="70px">
      <el-form-item label="载体名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入载体名称" clearable style="width: 200px;" />
      </el-form-item>
      <el-form-item label="rfid" prop="rfid">
        <el-input v-model="queryParams.rfid" placeholder="请输rfid信息" clearable style="width: 200px;" />
      </el-form-item>
      <el-form-item label="责任人" prop="responsiblePerson">
        <el-input v-model="queryParams.responsiblePerson" placeholder="请输入责任人" clearable style="width: 200px;" />
      </el-form-item>
      <el-form-item label="持有人" prop="holderName">
        <el-input v-model="queryParams.holderName" placeholder="请输入持有人" clearable style="width: 200px;" />
      </el-form-item>
      <el-form-item label="载体编号" prop="number">
        <el-input v-model="queryParams.number" placeholder="请输入载体编号信息" clearable style="width: 200px;" />
      </el-form-item>
      <el-form-item label="载体类型" prop="type">
        <el-select placeholder="请选择载体类型" v-model="queryParams.type" style="width: 200px;" clearable>
          <el-option v-for="item in carrierOptions" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="部门" prop="departmentId">
        <el-select placeholder="请选择部门" v-model="queryParams.departmentId" :disabled="disabled" @change="departValChange"
          clearable>
          <el-option v-for="item in departOptions" :key="item.deptId" :label="item.deptName" :value="item.deptId">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="区域">
        <el-cascader v-model="locationIds" :options="areaOptions" @change="handleAreaChange" :disabled="disabled"
          :props="{
            checkStrictly: true,
            label: 'regionName',
            value: 'regionName',
          }" clearable></el-cascader>
      </el-form-item>

      <el-form-item label="密级" prop="securityLevel">
        <el-select style="width: 200px;" placeholder="请选择密级" v-model="queryParams.securityLevel" :disabled="disabled"
          clearable>
          <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="date">
        <el-date-picker style="width: 300px;" v-model="queryParams.date" type="datetimerange" range-separator="至"
          value-format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始日期" end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['carrier:CarrierInfo:add']"
        >新增</el-button>
      </el-col> -->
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
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-upload2"
          size="mini"
          v-hasPermi="['carrier:CarrierInfo:import']"
          @click="handleImport"
          >导入</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button type="warning" plain icon="el-icon-download" size="mini" @click="handleExport"
          v-hasPermi="['carrier:carrierInfo:export']">导出
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain size="mini" @click="help = true">驱动程序下载</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList">
      </right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="CarrierInfoList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column type="index" label="唯一标识" width="85" align="center" />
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
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="handleUpdate(scope.row, 'view')">详情</el-button>
          <el-dropdown>
            <span class="el-dropdown-link">
              操作<i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-hasPermi="['carrier:carrierInfo:bindEpc']" @click.native="bindEPCInfo(scope.row.id)"  icon="el-icon-circle-plus">绑定标签</el-dropdown-item>
              <el-dropdown-item  v-hasPermi="['carrier:carrierInfo:readRfid']"  @click.native="rfidck(scope.row)" icon="el-icon-circle-plus">登记编码</el-dropdown-item>
              <el-dropdown-item @click.native="handleUpdate(scope.row, 'edit')"
                v-hasPermi="['carrier:CarrierInfo:edit']" icon="el-icon-edit">修改</el-dropdown-item>
              <el-dropdown-item @click.native="handleDelete(scope.row)" v-hasPermi="['carrier:CarrierInfo:remove']"
                v-if="scope.row.status == 1 || scope.row.status == 0" icon="el-icon-delete">删除</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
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
            <el-col :span="8">
              <el-form-item label="rfid编码" prop="rfid">
                <el-input v-model="form.rfid" disabled placeholder="请输入rfid编码" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="载体编号" prop="number" v-if="disabled">
                <el-input v-model="form.number" :disabled="disabled" placeholder="请输入载体编号" />
              </el-form-item>
            </el-col>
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
              <el-form-item label="载体产生时间" prop="produceTime">
                <el-date-picker clearable v-model="form.produceTime" type="date" value-format="yyyy-MM-dd"
                  @change="produceTimeChange" :disabled="disabled" :picker-options="pickerStartDate" placeholder="请选择">
                </el-date-picker>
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
            <el-col :span="8">
              <el-form-item label="密级" prop="securityLevel">
                <el-select placeholder="请选择密级" v-model="form.securityLevel" @change="selectChange" :disabled="disabled"
                  clearable>
                  <el-option v-for="item in secrecyLevel" :key="item.dictValue" :label="item.dictLabel"
                    :value="item.dictValue">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="部门" prop="departmentId">
                <el-select placeholder="请选择部门" v-model="form.departmentId" :disabled="disabled" @change="departChange"
                  clearable>
                  <el-option v-for="item in departOptions" :key="item.deptId" :label="item.deptName"
                    :value="item.deptId">
                  </el-option>
                </el-select>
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
              <el-form-item label="使用寿命截至时间" prop="produceEndTime">
                <el-date-picker clearable v-model="form.produceEndTime" type="date" value-format="yyyy-MM-dd"
                  @change="produceEndTimeChange" :disabled="disabled" :picker-options="pickerEndDate" placeholder="请选择">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">

              <el-form-item label="使用寿命(天)" prop="usefulLife">
                <el-input v-model="form.usefulLife" disabled placeholder="请输入使用寿命(天)" />
              </el-form-item>
            </el-col>
          </el-col>
        </el-row>
        <!-- <el-form-item label="唯一码" prop="uniqueCode">
          <el-input v-model="form.uniqueCode" :disabled="disabled" placeholder="请输入唯一码"/>
        </el-form-item> -->
        <!-- <el-form-item label="生产单位" prop="companyName">
          <el-select placeholder="请选择生产单位" v-model="form.companyName" :disabled="disabled" @change="companyChange"
            clearable>
            <el-option v-for="item in companyOptions" :key="item.deptId" :label="item.deptName" :value="item.deptId">
            </el-option>
          </el-select>
        </el-form-item> -->
      </el-form>
      <h2>知悉范围</h2>
      <div v-if="!disabled">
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
                    :filter-node-method="filterNode" ref="tree" node-key="id" default-expand-all highlight-current
                    @node-click="handleNodeClick" />
                </div>
              </div>
            </el-col>
            <!--用户数据-->
            <el-col :span="20" :xs="24">
              <el-form :model="userParams" ref="userForm" size="small" :inline="true" v-show="showSearch"
                label-width="68px">
                <el-form-item label="账号" prop="userName">
                  <el-input v-model="userParams.userName" placeholder="请输入账号" clearable style="width: 240px"
                    @keyup.enter.native="handleQuery" />
                </el-form-item>
                <el-form-item label="姓名" prop="nickName">
                  <el-select v-model="userParams.status" placeholder="请输入姓名" clearable style="width: 240px">
                    <el-option v-for="dict in dict.type.sys_normal_disable" :key="dict.value" :label="dict.label"
                      :value="dict.value" />
                  </el-select>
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
                <el-table-column label="单位部门" align="center" key="deptName" prop="dept.deptName"
                  v-if="columns[3].visible" :show-overflow-tooltip="true" />
                <el-table-column label="手机号码" align="center" key="phonenumber" prop="phonenumber"
                  v-if="columns[4].visible" width="120" />
                <el-table-column label="状态" align="center" key="status" v-if="columns[5].visible">
                  <template slot-scope="scope">
                    <div>{{ scope.row.status === "0" ? "启用" : "停用" }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="创建时间" align="center" prop="createTime" v-if="columns[6].visible" width="160">
                  <template slot-scope="scope">
                    <span>{{ parseTime(scope.row.createTime) }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <pagination v-show="userPages.total > 0" :total="userPages.total" :page.sync="userPages.pageNum"
                :limit.sync="userPages.pageSize" @pagination="getuserList('curr')" />
            </el-col>
          </el-row>
        </div>
      </div>
      <div v-else style="width: 100%;">
        <el-table v-loading="loading" row-key="userId" height="280" ref="userTable" :data="form.scopeList">
          <el-table-column label="用户编号" align="center" key="userId" prop="userId" v-if="columns[0].visible" />
          <el-table-column label="账号" align="center" key="userName" prop="userName" v-if="columns[1].visible"
            :show-overflow-tooltip="true" />
          <el-table-column label="姓名" align="center" key="nickName" prop="nickName" v-if="columns[2].visible"
            :show-overflow-tooltip="true" />
          <el-table-column label="单位部门" align="center" key="deptName" prop="dept.deptName" v-if="columns[3].visible"
            :show-overflow-tooltip="true" />
          <el-table-column label="手机号码" align="center" key="phonenumber" prop="phonenumber" v-if="columns[4].visible"
            width="120" />
          <el-table-column label="状态" align="center" key="status" v-if="columns[5].visible">
            <template slot-scope="scope">
              <div>{{ scope.row.status === "0" ? "启用" : "停用" }}</div>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" align="center" prop="createTime" v-if="columns[6].visible" width="160">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="scopeTotal > 0" :total="scopeTotal" :page.sync="scopeQueryParams.pageNum"
          :limit.sync="scopeQueryParams.pageSize" @pagination="getScopeList()"  style="margin-right: 10%;"/>
          </div>
        <!-- <pagination v-show="userPages.total > 0" :total="userPages.total" :page.sync="userPages.pageNum"
          :limit.sync="userPages.pageSize" @pagination="getuserList('curr')" /> -->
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
            @click="importTemplate">下载模板
          </el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="upload.open = false">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 发卡器 说明 -->
    <el-dialog  :close-on-click-modal="false" title="下载" center :visible.sync="help" width="40%" append-to-body>
<!--      <ul style="height: 60vh; overflow-y: auto; padding-right: 20px">-->
<!--        <li v-for="(item, index) in helpList" :key="index">-->
<!--          <p>-->
<!--            点击-->
<!--            <el-link :underline="false" style="margin-bottom: 3px" type="primary" v-show="item.btnTitle">{{-->
<!--              item.btnTitle-->
<!--            }}-->
<!--            </el-link>-->
<!--            按钮,-->
<!--            {{ item.title }}-->
<!--          </p>-->
<!--          <el-image class="helpImage" :src="item.imgUrl" :preview-src-list="[item.imgUrl]">-->
<!--          </el-image>-->
<!--          &lt;!&ndash; <img class="helpImage"  alt="" /> &ndash;&gt;-->
<!--          <el-divider></el-divider>-->
<!--        </li>-->
<!--      </ul>-->
      <el-row type="flex" style="width: 100%" justify="space-around">
        <el-button @click="download('win32')" type="text">win32位下载</el-button>
        <el-button @click="download('win')" type="text">win64位下载</el-button>
        <el-button  @click="download('linux')" type="text">linux通用下载</el-button>
      </el-row>
      <el-row type="flex" style="width: 100%" justify="space-around">
        <el-button @click="download('win32')">
          <img src="@/assets/images/windows.png" alt="windows">
        </el-button>
        <el-button @click="download('win')">
          <img src="@/assets/images/windows.png" alt="windows">
        </el-button>
        <el-button  @click="download('linux')">
          <img src="@/assets/images/linux.png" alt="linux">
        </el-button>
      </el-row>
    </el-dialog>

    <!-- 登记rfid -->
    <el-dialog :close-on-click-modal="false" title="介质编码写入RFID" :visible.sync="openRfid" width="530px" append-to-body>
      <el-row style="padding:0 10px;font-size: 18px;" type="flex" justify="space-between">
        <span style="color: #E6A23C;" v-if="rfidform.status == 2">请连接读卡器</span>
        <span style="color: #E6A23C;" v-else-if="rfidform.status == 3">读卡器连接成功</span>
        <span style="color: #409EFF;" v-else>请下载或者运行驱动</span>
        <span>RFID登记次数:{{ writeNumber }}</span>
      </el-row>
      <el-divider></el-divider>
      <div class="RFIDCSS">
        <ul v-if="rfidform.status == 3">
          <el-row>
            <span style="font-size: 18px">写卡器连接中，请将单张标签纸放置在写卡器上方写入</span>
          </el-row>
          <el-row>
            <span style="font-size: 18px;">其余标签纸与写卡器保持距离</span>
          </el-row>
          <el-row>
            <span style="text-align: left;font-size: 18px;font-weight: 700;margin-top: 10px;">
              介质编码:{{ rfidform.number }}
            </span>
          </el-row>
          <el-row>
            <span style="text-align: left;font-size: 18px;font-weight: 700;margin-top: 10px;">
              户籍化编码:{{ rfidform.rfid }}
            </span>
          </el-row>
          <el-row v-if="rfidform.status && writeNumber >= 1">
            <span style="color:#F56C6C">*户籍化编码已登记过{{ writeNumber }}次，请填写登记原因</span>
          </el-row>
          <el-row v-if="rfidform.status && writeNumber >= 1">
            <el-form>
              <el-form-item style="font-size: 18px;font-weight: 700" label-width="40px" label="原因">
                <el-input v-model="rfidform.result"></el-input>
              </el-form-item>
            </el-form>
          </el-row>

        </ul>
      </div>

      <div slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" @click="duqu">读取</el-button> -->
        <!-- <el-button type="primary" @click="textxieru">测试写入</el-button> -->
        <el-button @click="chongxing" type="primary" plain v-if="!rfidform.status">重新连接</el-button>
        <el-button :disabled="rfidform.izDoing" type="primary" v-else @click="submitRfid">写 入</el-button>
        <el-button @click="openRfid = false">取 消</el-button>
      </div>
    </el-dialog>

  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import { listData } from "@/api/system/dict/data";
import { listUser, deptTreeSelect } from "@/api/system/user";
import {
  listCarrierInfo,
  getCarrierInfo,
  delCarrierInfo,
  addCarrierInfo,
  updateCarrierInfo,
  getSelectCarrCabinet,
  carrierBindEpc,
  mediumqueryRFID, mediuregisterRfid,
  scopeList
} from "@/api/carrier/CarrierInfo";
import { listDept } from "@/api/system/dept";
import { listLocation } from "@/api/carrier/location";
import { getDays } from "@/utils/index";
import axios from 'axios'
import { getParentsById } from "@/utils/ruoyi.js";
import { rfidStatus } from "@/api/lock";
import user from "@/views/collection/container/user.vue";

export default {
  name: "CarrierInfo",
  components: { user },
  dicts: ['sys_normal_disable', 'sys_user_sex'],
  data() {
    return {
      help: false,
      helpList: [
        {
          btnTitle: "点击下载按钮",
          title: "下载程序包",
          imgUrl: require("@/assets/images/help/downloadRFID/xz.png"),
        },
        {
          btnTitle: "",
          title: "解压zip文件并进入到client文件，双击.exe文件运行程序",
          imgUrl: require("@/assets/images/help/downloadRFID/jr.png"),
        },
        {
          btnTitle: "",
          title: "出现下图所示，代表运行成功，插入RFID登记机器即可",
          imgUrl: require("@/assets/images/help/downloadRFID/dj.png"),
        }
      ],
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
      areaOptions: [],
      carrierOptions: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        number: null,
        rfid: null,
        type: null,
        securityLevel: '',
        date: [],
        responsiblePerson: null,
        holderName: null,
        departmentId: null,
        pathName: null,
      },
      locationIds: [],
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
      scopeUSerTotal: 0,
      cabinetList: [],
      companyOptions: [],
      departOptions: [],
      userParams: {
        userName: undefined,
        phonenumber: undefined,
        status: undefined,
        deptId: undefined,
      },
      selectRow: {},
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
        // deviceSerialNumber: [
        //   { required: true, message: "sn码不能为空", trigger: "blur" }
        // ],
        // number: [
        //   { required: true, message: "载体编号不能为空", trigger: "blur" }
        // ],
        type: [
          { required: true, message: "载体类型不能为空", trigger: "change" }
        ],
        // rfid: [
        //   { required: true, message: "rfid编码不能为空", trigger: "blur" }
        // ],
        responsiblePersonId: [
          { required: true, message: "负责人不能为空", trigger: "change" }
        ],
        // cabinetGroupIdList: [
        //   { required: true, message: "存放柜子不能为空", trigger: "change" }
        // ],
        // secrecyPeriod: [
        //   { required: true, message: "密保不能为空", trigger: "blur" }
        // ],
        // produceEndTime: [
        //   { required: true, message: " 使用寿命截至时间", trigger: "change" }
        // ],
        // produceTime: [
        //   { required: true, message: "载体产生时间", trigger: "change" }
        // ],
        // secrecyEndTime: [
        //   { required: true, message: "保密期限截止日期", trigger: "change" }
        // ],
        securityLevel: [
          { required: true, message: "密级不能为空", trigger: "change" }
        ],
        // usefulLife: [
        //   { required: true, message: "使用寿命不能为空", trigger: "blur" }
        // ],
        holderNameId: [
          { required: true, message: "当前持有者不能为空", trigger: "chang" }
        ],
        // companyName: [
        //   { required: true, message: "生产单位不能为空", trigger: "chang" }
        // ],
        departmentId: [
          { required: true, message: "部门不能为空", trigger: "chang" }
        ],
        // documentNumber: [
        //   { required: true, message: "文号不能为空", trigger: "blur" }
        // ],
        // uniqueCode: [
        //   { required: true, message: "唯一码不能为空", trigger: "blur" }
        // ],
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
        url: process.env.VUE_APP_BASE_API + "/carrier/CarrierInfo/importCarrierData"
      },
      openRfid: false,
      rfidform: {
        izDoing: false,
        status: 0,
        rfid: "",
        number: 0,
        result: ""
      },
      writeNumber: 0,
      scopeQueryParams:{
        pageNum: 1,
        pageSize: 10,
      },
      scopeTotal:0,
    };
  },

  watch: {
    // 根据名称筛选部门树
    deptName(val) {
      this.$refs.tree.filter(val);
    }
  },
  created() {
    this.listData()
    this.getList();
    this.getlistLocation();

  },
  methods: {
    //增加区域查询
    async getlistLocation() {
      let res = await listLocation()
      this.areaOptions = this.handleTree(res.rows);
    },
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
    getScopeList(){
      let obj = this.scopeQueryParams 
      obj.id = this.selectRow.id
      scopeList(obj).then(res => {
          this.scopeUserList = res.rows 
          this.scopeTotal = res.total
        })
    },
    /** 查询载体信息列表 */
    getList() {
      this.loading = true;
      let params = {
        ...this.queryParams,
        startTime: this.queryParams.date.length ? this.queryParams.date[0] : '',
        endTime: this.queryParams.date.length ? this.queryParams.date[1] : '',
      }
      listCarrierInfo(params).then(response => {
        this.CarrierInfoList = response.rows;
        this.total = response.total;
        this.loading = false;
      });

      this.getlistDept();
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
      Object.keys(this.form).forEach(key => {
        this.form[key] = "";
      })
      this.form.cabinetGroupIdList = [];
      delete this.form.id;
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
      console.log(value)
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == value).nickName
      this.form.holderNameId = value
      this.form.holderName = this.seletUser.find(e => e.userId == value).nickName
    },
    selectionUserChange(row) {
      console.log(row, 'rowrow')
      if(!this.initState) {
        this.scopeUserList = row
      } 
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
    async getlistDept() {
      let res = await listDept()
      if (res.code == 200) {
        this.companyOptions = res.data.filter(e => e.parentId == '0')
        this.departOptions = res.data.filter(e => e.parentId !== '0')
      }
    },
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
      this.disabled = false;
      this.reset();
      this.getlistUser()
      this.cabinetList = await this.getSelectCarrCabinet()
      this.getlistDept()
      this.getDeptTree()
      this.getuserList()
      this.open = true;
      this.title = "添加载体信息";
    },
    /** 修改按钮操作 */
    async handleUpdate(row, type) {
      this.selectRow = row;
      this.disabled = type === 'view'
      this.reset();
      const id = row.id || this.ids
      this.getDeptTree()
      this.getuserList()
      this.getlistUser()
      this.getlistDept()
      this.cabinetList = await this.getSelectCarrCabinet()
      getCarrierInfo(id).then(response => {
        let form = response.data;
        if (response.data.cabinetGroupId && response.data.cabinetCellId) {
          form.cabinetGroupIdList = [response.data.cabinetGroupId, response.data.cabinetCellId]
        } else {
          form.cabinetGroupIdList = []
        }
        this.form = form;
        this.scopeUserList = response.data.scopeList || []


        this.title = type === 'view' ? '查看载体信息' : "修改载体信息";
        this.open = true;
        let obj = this.scopeQueryParams 
        obj.id = id
        scopeList(obj).then(res => {
          this.scopeUserList = res.rows 
          this.scopeTotal = res.total
          this.$nextTick(() => {
          if (this.scopeUserList.length) {
            this.initState = true
            console.log(this.scopeUserList ,  this.userList)
            this.userList.forEach(item => {
              console.log(item)
              let idx = this.scopeUserList.findIndex(e => e.userId === item.userId)
              console.log(idx)
              if (idx > -1) {
                this.$refs.userTable.toggleRowSelection(item, true)
              }
            })
            this.initState = false
          }
        })
        })
      });
    },
    /** 查询部门下拉树结构 */
    getDeptTree() {
      deptTreeSelect().then(response => {
        this.deptOptions = response.data;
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
    getuserList() {
      this.loading = true;
      let { pageNum, pageSize } = this.userPages;
      listUser({ ...this.userParams, pageSize, pageNum }).then(response => {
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
      let form = this.companyOptions.find(item => item.deptName == value)
      if (form) {
        this.form.companyId = form.deptId
      }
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

    departChange(value) {
      let form = this.departOptions.find(item => item.parentId == value)
      if (form) {
        this.form.departmentName = form.deptName
      }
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
      this.$refs["form"].validate(valid => {
        if (valid) {
          let cabinetInfo = {}
          let list = this.cabinetList.filter(e => e.id == this.form.cabinetGroupIdList[0])
          if (list.length) {
            this.form.cabinetGroupIdList.forEach(item => {
            })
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
            if (this.form.scopeList) {
              this.scopeUserList.forEach(item => {
                let row = this.form.scopeList.find(e => e.userId !== item.userId)
                if (row) {
                  params.addScopeList.push({
                    userId: item.userId,
                  })
                }
              })
              this.form.scopeList.forEach(item => {
                let row = this.scopeUserList.find(e => e.userId == item.userId)
                if (!row) {
                  params.delScopeList.push({ id: item.id })
                }
              })
            } else {
              this.scopeUserList.forEach(item => {
                params.addScopeList.push({
                  userId: item.userId
                })
              })
            }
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
                this.$router.push({ path: '/approves/checkinApprove' })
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
        return delCarrierInfo(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {
      });
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download('carrier/CarrierInfo/importCarrierTemplate', {}, `载体信息_${new Date().getTime()}.xlsx`)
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
     download(filename) {
      let host = window.location.origin
      const a = document.createElement('a');
      a.href = `${host}/download/${name}.zip`;
      a.download = filename || 'downloaded-file'; // 设置下载的文件名
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
       this.help = false;
    },
    //录入rfid
    bindEPCInfo(id) {
      let that = this;
      axios({
        method: 'post',
        url: `http://localhost:7702/rfid/read-one`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }).then(data => {
        console.log(data);
        if (data.data.code !== 200) {
          this.$message({
            message: data.data.msg,
            type: 'warning'
          });
          return;
        }
        let reqData = data.data.data[0];
        console.log(reqData);
        let epid = reqData.data;
        let tid = reqData.tid;
        //确认框
        this.$confirm('确认绑定编号[' + epid + ']标签？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          carrierBindEpc(id, epid, tid).then(res => {
            if (res.code === 200) {
              that.$message({
                message: '绑定成功',
                type: 'success'
              });
              that.getList();
            } else {
              that.$message({
                message: res.msg,
                type: 'error'
              });
            }
          });
        }).catch(() => {
        });
      }).catch(e => {
        console.log(e);
        this.$message({
          message: '请运行驱动',
          type: 'warning'
        });
        console.log('错误', e);
      });
    },
    chongxing() {
      axios({
        method: 'post',
        url: 'http://localhost:7702/rfid/status',
      }).then(res => {
        let status = 0;
        console.log(res);
        if (!res.data) {
          //未安装驱动
          status = 1;
        } else {
          let msg = res.data.msg;
          if (msg !== "操作成功") {
            //未连接读卡器
            status = 2;
          } else {
            status = 3;
          }
        }
        this.rfidform.status = status;
      }).catch((e) => {
        this.$message({
          message: '请运行驱动',
          type: 'warning'
        });
        console.log('错误', e)
        // this.$modal.msgWarning('')
      })
    },
    rfidck(row) {
      this.writeNumber = row.rfidCount || 0
      this.rowForm = row
      mediumqueryRFID(row.id).then(res => {
        this.rfidform.izDoing = false;
        this.rfidform.id = res.data.id;
        this.rfidform.rfid = res.data.rfid;
        this.rfidform.number = res.data.number;
      }).then(e => {
        this.chongxing()
        this.openRfid = true
      })
    },
    //写入按钮
    submitRfid() {
      if (!this.rfidform.result && this.writeNumber >= 1) {
        this.$message({
          message: '请填写多次登记RFID原因',
          type: 'warning'
        });
        return
      }
      this.rfidform.izDoing = true;
      let _that = this
      axios({
        method: 'post',
        // url: `http://localhost:7702/rfid/write-one?data=${this.rfidform.id.substring(this.rfidform.id.length - 6) + new Date().getTime()}`,
        url: `http://localhost:7702/rfid/write-one?data=${this.rfidform.rfid}`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }).then(res => {
        const { code, msg } = res.data;
        if (code === 200) {
          _that.$modal.msgSuccess("写入成功");
          // this.rowForm.rfidCount += 1
          mediuregisterRfid({ id: this.rfidform.id, remark: this.rfidform.result }).then(res => {
            if (res.code === 200) {
              this.openRfid = false
              this.writeNumber = 0
              this.rfidform = {
                status: false,
                rfid: "",
                result: ""
              }
              // mediumupdate(this.rowForm).then(res => {
              // if (res.code === 200) {
              this.getList();
              //   }
              // })
            } else {
              _that.$modal.msgError(res.msg);
            }
          })
          // this.getList();
        } else {
          _that.$modal.msgError(msg);
        }

        // this.rfidform.status = res.data
      }).catch((e) => {
        console.log('错误', e)
        // this.$modal.msgWarning('')
      }).finally(() => {
        this.rfidform.izDoing = false;
      })

    },
  }
};
</script>
<style lang="scss" scoped>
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

.info-box {
  border: 1px solid rgb(220, 223, 230);
  border-radius: 5px;
  padding-top: 10px;
  background-color: rgba(220, 223, 230, 0.20);
  margin-bottom: 15px;
}
</style>
<style lang="scss"></style>
