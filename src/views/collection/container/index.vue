<template>
  <div class="app-container home">
    <TableComp ref="tableCom" :columnList="columnList" :tableData="tableData" :loading="loading"
               :rowClassName="tableRowClassName" @handleSelectionChange="handleALlBox">
      <!-- 头部按钮 -->
      <template slot="header">
        <el-row type="flex" :justify="'space-between'">
          <div>
            <el-button type="primary" plain size="small" @click="addrong">新增容器
            </el-button>
            <el-button type="primary" plain size="small" @click="cucunzaiti">扫码选择容器
            </el-button>
            <el-button type="success" plain size="small" @click="openopen('inUse', '批量预约送销')">批量预约送销
            </el-button>
            <el-button type="primary" plain size="small" @click="openopen('scheduledForDisposal', '生成送销任务')">
              生成送销任务
            </el-button>
            <el-button size="small" type="primary" v-hasPermi="['system:lock:boxInit', 'system:lock:boxAuthorize']"
                       @click="startBoxLockAction()">
              分配权限
            </el-button>
            <el-button size="small" type="primary" @click="printCodeAction">
              打印容器编码
            </el-button>
            <!--            开始读取锁号-->
            <el-button :loading="readLockIdFrom.isDone" size="small" type="primary" @click="startReadLockIdAction">
              读取锁号
            </el-button>
          </div>

          <el-button type="primary" size="small" @click="help = true">帮助
          </el-button>
        </el-row>
        <!-- 新增容器 -->
        <el-collapse-transition>
          <el-card class="box-card" v-if="open" style="margin-top: 10px">
            <div slot="header">
              <span>新增容器</span>
            </div>
            <el-form style="margin-top: 10px" ref="form" :model="form" label-width="80px" inline>
              <el-form-item label="容器类型" prop="containerType" :rules="[
                {
                  required: true,
                  message: '容器类型不能为空',
                  trigger: 'blur',
                },
              ]">
                <el-select v-model="form.containerType" placeholder="容器类型" clearable>
                  <el-option v-for="item in containerType" :key="item.code" :label="item.info" :value="item.code">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="生产厂商" prop="manufacturer" :rules="[
                {
                  required: true,
                  message: '生产厂商不能为空',
                  trigger: 'blur',
                },
              ]">
                <el-select v-model="form.manufacturer" placeholder="生产厂商" clearable>
                  <el-option v-for="item in manuFacturerOpit" :key="item.code" :label="item.info" :value="item.code">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="容器编码" prop="identifierCode" :rules="[
                {
                  required: true,
                  message: '请点击输入框扫二维码',
                  trigger: 'blur',
                },
              ]">
                <el-input ref="printInput" @keyup.native="handleKeyUp" style="width: 220px"
                          v-model="form.identifierCode" placeholder="请点击输入框扫二维码" clearable></el-input>
              </el-form-item>
            </el-form>
          </el-card>
        </el-collapse-transition>
        <!-- 扫码选择容器 -->
        <el-collapse-transition>
          <el-card class="box-card" v-if="printFlage" style="margin-top: 10px">
            <div slot="header">
              <span>扫码选择容器</span>
            </div>
            <el-form style="margin-top: 10px" :model="printBoxform" inline>
              <el-form-item label="容器编码" prop="input" :rules="[
                {
                  required: false,
                  message: '请点击输入框扫二维码',
                  trigger: 'blur',
                },
              ]">
                <el-input style="width: 240px" ref="printBoxInput" @keyup.native="handleKeyPrintBox"
                          v-model="printBoxform.input" placeholder="请点击输入框扫二维码"></el-input>
              </el-form-item>
              <el-form-item label="">
                <el-input style="width: 240px; opacity: 0"></el-input>
              </el-form-item>
            </el-form>
          </el-card>
        </el-collapse-transition>

        <el-switch v-model="displayCancel" active-text="显示已送销和已注销容器历史记录" style="margin: 15px 0"
                   @change="getList()">
        </el-switch>
      </template>
      <!-- 嵌入 容器类型表格头部 -->
      <template slot="containerTypeName" scope="{scope}">
        <el-popover width="100" placement="bottom" trigger="click">
          <el-select @clear="getList" clearable @change="getList" class="inline-input"
                     v-model="queryParams.containerType" placeholder="请选择容器类型" style="width: 120px">
            <el-option v-for="item in containerType" :key="item.code" :label="item.info" :value="item.code">
            </el-option>
          </el-select>
          <p slot="reference">
            容器类型
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 容器编码表格头部 -->
      <template slot="identifierCode" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-input @clear="getList" clearable style="width: 150px" v-model="queryParams.identifierCode"
                    @change="getList" placeholder="请输入容器编码"></el-input>
          <p slot="reference">
            容器编码
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 状态表格头部 -->
      <template slot="statusName" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-select @clear="getList" clearable @change="getList" class="inline-input" v-model="queryParams.status"
                    placeholder="请选择状态" style="width: 150px">
            <el-option v-for="item in statusOption" :key="item.code" :label="item.info" :value="item.code">
            </el-option>
          </el-select>
          <p slot="reference">
            状态
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 嵌入 状态表格头部 -->
      <template slot="stateName" scope="{scope}">
        <div :style="{color: scope.row.state === '1'? '#ffba00' : scope.row.state === '2'?'#13ce66' : scope.row.state === '0'? '#333333' : scope.row.state === '3'? '#333333' : 'red'}">{{ scope.row.stateName }}</div>
      </template>
      <!-- 嵌入 状态开始时间表格头部 -->
      <template slot="statusStartTime" scope="{scope}">
        <el-popover placement="bottom" trigger="click">
          <el-date-picker @clear="getList" clearable @change="getList" v-model="dateRange" style="width: 200px"
                          value-format="yyyy-MM-dd" type="daterange" range-separator="-" start-placeholder="开始日期"
                          end-placeholder="结束日期"></el-date-picker>

          <p slot="reference">
            状态开始时间
            <i class="el-icon-caret-bottom"></i>
          </p>
        </el-popover>
      </template>
      <!-- 临时编号嵌入 -->
      <template slot="prop3" scope="{scope}">
        <div class="storageCarrier">
          <el-input v-model="scope.row.tempNo" @change="tableblue(scope.row, '临时编号修改成功')"></el-input>
        </div>
      </template>
      <!-- 备注嵌入 -->
      <template slot="prop4" scope="{scope}">
        <div class="storageCarrier">
          <el-input :autosize="{ minRows: 1, maxRows: 6 }" @change="tableblue2(scope.row, '备注修改成功')"
                    type="textarea"
                    v-model="scope.row.remark"></el-input>
        </div>
      </template>

      <!-- 操作嵌入 -->
      <template v-slot:action="{ scope }">
        <el-row :gutter="20" type="flex" justify="space-between">
          <div v-if="scope.row.izInit === 'Y'" style="margin-left: auto;margin-right: auto;">
            <el-button type="primary" size="mini" @click="jumpVector(scope.row)"
                       :disabled="scope.row.status != 'inUse'" style="margin-left: 10px;">存储载体管理
            </el-button>
            <!-- <el-button size="mini" type="success" :disabled="scope.row.status != 'inDisposalProcess'"
              v-if="scope.row.status == 'inDisposalProcess'" @click="recallTask">撤回任务
            </el-button> -->
            <el-button size="mini" type="success" :disabled="scope.row.status != 'inUse'"
                       v-if="scope.row.status == 'inUse'" @click="qitingzhu(4, scope.row)">预约送销
            </el-button>
            <el-button size="mini" type="success" v-if="scope.row.status == 'scheduledForDisposal'"
                       @click="qitingzhu(5, scope.row)">撤回预约
            </el-button>
          </div>
          <div v-else>
            <!--            <el-button size="mini" type="primary" v-hasPermi="['system:lock:boxIdAdd']"-->
            <!--                       @click="addLockIdAction(scope.row.id)">-->
            <!--              读取锁号-->
            <!--            </el-button>-->
            <!-- <el-button
              size="mini"
              type="success"
              @click="startInitBoxAction(scope.row.id)"
            >初始化
            </el-button> -->
          </div>
          <el-popover placement="bottom" trigger="click" style="margin-bottom:10px;margin-right: 15px;">
            <el-row type="flex" justify="center" v-if="scope.row.status == 'inUse'" style="margin-bottom:10px">
              <el-button size="mini" type="info" :disabled="scope.row.status != 'inUse'"
                         @click="qitingzhu(1, scope.row)">停用容器
              </el-button>
            </el-row>

            <el-row type="flex" justify="center" v-if="scope.row.status == 'outOfService'" style="margin-bottom:10px">
              <el-button size="mini" type="info" :disabled="scope.row.status != 'outOfService'"
                         @click="qitingzhu(2, scope.row)">启用容器
              </el-button>
            </el-row>
            <el-row type="flex" justify="center" v-if="scope.row.status == 'outOfService'" style="margin-bottom:10px">
              <el-button type="primary" size="mini" :disabled="scope.row.status != 'outOfService'"
                         @click="qitingzhu(3, scope.row)">注销容器
              </el-button>
            </el-row>

            <el-row type="flex" justify="center" style="margin-bottom:10px">
              <el-button size="mini" type="danger" @click="yichang(scope.row.id)">异常报备
              </el-button>
            </el-row>

            <!--            <el-row type="flex" justify="center" style="margin-bottom:10px">-->
            <!--              <el-button size="mini" type="primary" @click="addLockIdAction(scope.row.id)">-->
            <!--                读取锁号-->
            <!--              </el-button>-->
            <!--            </el-row>-->

            <!-- <el-row type="flex" justify="center" style="margin-bottom:10px">
              <el-button
                size="mini"
                type="success"
                @click="startInitBoxAction(scope.row.id)">
                再初始化
              </el-button>
            </el-row> -->
            <!-- <el-row type="flex" justify="center">
              <el-button
                size="mini"
                type="primary"
                v-hasPermi="['system:lock:boxReset']"
                @click="getBoxReset(scope.row)">
                配置重置
              </el-button>
            </el-row> -->
            <el-button size="mini" style="margin-left:10px" slot="reference" type="text">更多</el-button>
          </el-popover>
        </el-row>


      </template>
    </TableComp>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList"/>
    <!-- 异常报备弹窗 -->
    <el-dialog :close-on-click-modal="false" title="异常报备" :visible.sync="open2" width="500px" append-to-body>
      <el-form ref="form2" :model="form2" label-width="80px">
        <el-form-item label="异常报备" prop="type" :rules="[
          { required: true, message: '异常报备不能为空', trigger: 'blur' },
        ]">
          <el-radio-group v-model="form2.type">
            <el-radio label="damaged">损坏</el-radio>
            <el-radio label="lost">遗失</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form2.remark" type="textarea" placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm2">确 定</el-button>
        <el-button @click="open2 = false">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 批量-->
    <el-dialog :close-on-click-modal="false" :title="title3" :visible.sync="open3" width="80%" append-to-body>
      <TableComp :columnList="columnList2" :tableData="tableData2" @handleSelectionChange="handleSelectionChange">
      </TableComp>
      <pagination v-show="total2 > 0" :total="total2" :page.sync="queryParams2.pageNum"
                  :limit.sync="queryParams2.pageSize" @pagination="getList2"/>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="piliangyuyue" size='mini'>确 定</el-button>
        <el-button @click="open3 = false" size='mini'>取 消</el-button>
      </div>
    </el-dialog>

    <!-- 帮助 -->
    <el-dialog :close-on-click-modal="false" title="帮助" :visible.sync="help" width="80%" append-to-body>
      <ul style="height: 60vh; overflow-y: auto; padding-right: 20px">
        <li v-for="(item, index) in helpList" :key="index">
          <p>
            点击
            <el-link :underline="false" style="margin-bottom: 3px" type="primary">{{ item.btnTitle }}
            </el-link>
            按钮,
            {{ item.title }}
          </p>
          <el-image class="helpImage" :src="item.imgUrl" :preview-src-list="[item.imgUrl]">
          </el-image>
          <!-- <img class="helpImage"  alt="" /> -->
          <el-divider></el-divider>
        </li>
      </ul>
    </el-dialog>
    <!--    箱子分配开锁权限-->
    <el-dialog :close-on-click-modal="false" :title="fromTitle" :visible.sync="isShowBoxLock" width="30%"
               v-loading="loadingFinger" element-loading-text="正在操作，请稍等" @close="
        userList = [],
        fingerList = [],
        boxLockForm.carrierIds = [],
        $refs.tableCom.cancelSelection()
        " append-to-body>
      <el-form class="class_form" label-width="100px" :model="boxLockForm">
        <el-row>
          <el-col>
            <el-form-item label="开始时间: "
                          :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
              <el-date-picker v-model="boxLockForm.from" type="date" placeholder="选择日期" value-format="yyyy-MM-dd"
                              style="width: 100%"/>
            </el-form-item>

            <el-form-item label="结束时间: "
                          :rules="[{ required: true, message: '请选择结束时间', trigger: 'change' }]">
              <el-date-picker v-model="boxLockForm.to" type="date" placeholder="选择日期" value-format="yyyy-MM-dd"
                              style="width: 100%"/>

            </el-form-item>
            <el-form-item label="选择人员" :rules="[{ required: true, message: '请选择选择人员', trigger: 'change' }]">
              <span v-if="fingerList.length" style="margin-right: 10px;">{{ getUserName() }}</span>
              <el-button type="primary" size="mini" @click="chooseUser = true">选择人员</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="automatic">确 定</el-button>
        <el-button @click="isShowBoxLock = false">取 消</el-button>
      </template>
    </el-dialog>
    <!-- 登记rfid -->
    <el-dialog :close-on-click-modal="false" title="介质编码写入RFID" :visible.sync="openRfid" width="530px"
               append-to-body>
      <el-row style="padding:0 10px;font-size: 18px;" type="flex" justify="space-between">
        <span style="color: #E6A23C;" v-if="rfidform.status == 2">请连接读卡器</span>
        <span style="color: #E6A23C;" v-else-if="rfidform.status == 3">读卡器连接成功</span>
        <span style="color: #409EFF;" v-else>请下载或者运行驱动</span>
        <!-- <span>RFID登记次数:{{ writeNumber }}</span> -->
      </el-row>
      <el-divider></el-divider>
      <div class="RFIDCSS">
        <ul v-if="rfidform.status == 3">
          <li style="margin-bottom:15px">
            <span style="font-size: 18px">写卡器连接中，请将单张标签纸放置在写卡器上方写入</span>
          </li>
          <li style="margin-bottom:15px">
            <span style="font-size: 18px;">其余标签纸与写卡器保持距离</span>
          </li>
          <li style="margin-bottom:15px">
            <span style="text-align: left;font-size: 18px;font-weight: 700;margin-top: 10px;">
              介质编码:{{ rfidform.identifierCode }}
            </span>
          </li>
          <!-- <li v-if="rfidform.status && writeNumber >= 1" style="margin-bottom:15px">
            <span style="color:#F56C6C">*户籍化编码已登记过{{ writeNumber }}次，请填写登记原因</span>
          </li> -->
        </ul>
      </div>

      <div slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" @click="duqu">读取</el-button> -->
        <!-- <el-button type="primary" @click="textxieru">测试写入</el-button> -->

        <!-- <el-button type="primary" plain v-if="rfidform.status && writeNumber >= 1"
                   @click="multipleCauses = true">填写原因
        </el-button> -->
        <el-button @click="chongxing" type="primary" plain v-if="!rfidform.status">重新连接</el-button>
        <el-button type="primary" v-else @click="submitRfid">写 入</el-button>
        <el-button @click="openRfid = false">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog @close="chooseUser = false" :close-on-click-modal="false" title="选择人员" :visible="true"
               v-if="chooseUser"
               width="60%" append-to-body>
      <user @closeFinger="closeFinger"></user>
    </el-dialog>

    <el-dialog
        title="提示"
        :visible.sync="readLockIdFrom.show"
        width="30%">
      <span>请用指纹接触收缴箱锁芯</span>
      <el-form label-width="100px">
        <el-form-item label="工作时间(分钟)">
          <el-input type="number" v-model="readLockIdFrom.time"/>
        </el-form-item>
        <el-form-item label="锁号">
          <el-select multiple :multiple-limit="2" v-model="readLockIdFrom.selectIds">
            <el-option v-for="item in readLockIdFrom.lockId" :key="item" :label="item" :value="item">
              {{ item }}
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="收缴箱">
          <el-select v-model="readLockIdFrom.boxId">
            <el-option v-show="item.izInit==='N'" v-for="item in tableData" :key="item.id" :label="item.identifierCode"
                       :value="item.id"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button :loading="readLockIdFrom.isDone" type="primary" @click="getLockIds">加载锁号</el-button>
        <el-button :loading="readLockIdFrom.isUpload" type="primary" @click="uploadLockId">上传锁号</el-button>
        <el-button @click="comUploadLockId">确定完成</el-button>
     </span>
    </el-dialog>
  </div>
</template>

<script>
// import { loadAll } from "@/utils/mock.js";
import moment from "moment";
import {
  enumscarrierStatus,
  carrierDexceptionRepor,
  carrierbatchUpdate,
  carrierupdate,
  enumscontainerType,
  carrieradd,
  enumsmanufacturer,
  enumscarrierDetailsStatus,
  carrierlist,
  carrierUpdateTempNo,
  carrierUpdateRemark,
  deliveryadd,
  carrierDetailsqueryDetailCount,
  boxReset
} from "@/api/capture";
import {
  addLockAuth,
  addLockId,
  initCarrier,
  rfidWritOne,
  rfidStatus,
  addFingerPrint,
  addFingerToKey,
  addLockIdByList,
  getLockId,
  printCarrierCode,
  setReadLock,
} from "@/api/lock";
// import {printQrCode} from "@/api/print";
import user from "./user.vue"

export default {
  name:'container',
  data() {
    return {
      total2: 0,
      loadingFinger: false,
      idsUser: [],
      fingerList: [],
      chooseUser: false,
      multipleForm: {},
      multipleCauses: false,
      openRfid: false,
      rfidform: [],
      rowForm: [],
      writeNumber: 0,
      helpList: [
        {
          btnTitle: "新增容器",
          title: "点击容器编码输入框，扫描容器编码二维码可快速增加容器",
          imgUrl: require("@/assets/images/help/contanier/addBtn.jpg"),
        },
        {
          btnTitle: "选择扫码容器",
          title: "可以扫码来将已有的容器进行置顶，快速操作容器",
          imgUrl: require("@/assets/images/help/contanier/printCode.jpg"),
        },
        {
          btnTitle: "批量预约送销",
          title: "勾选需送销的容器，点击确定，可快速更改容器状态为预约送销",
          imgUrl: require("@/assets/images/help/contanier/batchInUse.jpg"),
        },
        {
          btnTitle: "生成送销任务",
          title: "勾选需生成送销任务的容器，点击确定，可快速生成送销任务",
          imgUrl: require("@/assets/images/help/contanier/inUsePlan.jpg"),
        },
        {
          btnTitle: "显示已送销和已注销容器历史记录",
          title: "可在列表显示已送销和已注销容器历史记录",
          imgUrl: require("@/assets/images/help/contanier/planIng.jpg"),
        },
        {
          btnTitle: "存储载体管理",
          title: "可跳转至载体管理界面登记载体信息",
          imgUrl: require("@/assets/images/help/contanier/carrierStrong.jpg"),
        },
        {
          btnTitle: "停用/启用",
          title: "可更改容器状态为启用/停用",
          imgUrl: require("@/assets/images/help/contanier/stopAndUse.jpg"),
        },
        {
          btnTitle: "预约送销",
          title: "可更改容器状态为预约送销",
          imgUrl: require("@/assets/images/help/contanier/inUse.jpg"),
        },
        {
          btnTitle: "异常报备",
          title: "可上报损坏或遗失的容器",
          imgUrl: require("@/assets/images/help/contanier/notNormal.jpg"),
        },
        {
          btnTitle: "撤回",
          title: "可撤回预约送销中的的容器",
          imgUrl: require("@/assets/images/help/contanier/withdraw.jpg"),
        },
      ],
      help: false,
      printBoxform: {},
      printFlage: false,
      printTableform: {},
      // 容器类型下拉框
      containerType: [
        {
          code: "box",
          info: "收缴箱"
        }
      ],
      // 生产厂商下拉框
      manuFacturerOpit: [],
      // 状态下拉框
      statusOption: [],
      // 日期范围
      dateRange: [],
      open: false,
      open3: false,
      // 遮罩层
      loading: true,
      form: {
        containerType: "",
        manufacturer: "",
      },
      open2: false,
      form2: {
        type: "",
        remark: "",
      },
      title3: "",
      queryParams2: {
        pageNum: 1,
        pageSize: 10,
        containerType: "box"
      },
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        identifierCode: "",
        manufacturer: "",
        status: "",
        containerType: "box"
      },
      total: 0,
      displayCancel: false,
      tableData: [],
      tableData2: [],
      multipleSelection: [],
      columnList: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            type: "index",
            label: "序号",
            width: "55",
          },
          {
            prop: "containerTypeName",
            label: "容器类型",
            width: 120,
            // sortable: true,
          },
          {
            prop: "manufacturerName",
            label: "生产厂商",
            width: 80,
            // sortable: true,
          },
          {
            prop: "identifierCode",
            label: "容器编码",
            width: 120,
            // sortable: true,
          },

          {
            
            prop: "statusName",
            label: "状态",
            width: 100,
            // sortable: true,
          },
          {
            slotName:'stateName',
            prop: "stateName",
            label: "审核状态",
            width: 100,
            // sortable: true,
          },
          {
            prop: "statusStartTime",
            label: "状态开始时间",
            width: 150,
            formatter: function (row, column) {
              return moment(row.statusStartTime).format("YYYY-MM-DD HH:mm:ss");
            },
            //YYYY-MM-DD HH:mm
            //// sortable: true,
          },
          {
            prop: "dataStorageMedium",
            label: "存储载体",
            width: 180,
            // width: 300
          },
        ],
        slot: [
          {
            prop: "prop3",
            label: "临时编号",
            // width: 150,
            // sortable: true,
          },
          {
            prop: "prop4",
            label: "备注",
            // width: 150,
            // width: 300
          },

          {
            prop: "action",
            label: "操作",
            width: 260,
            align: "center",
          },
        ],
      },

      columnList2: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            prop: "containerTypeName",
            label: "容器类型",
            width: 80,
          },
          {
            prop: "manufacturerName",
            label: "生产厂商",
            width: 80,
          },
          {
            prop: "identifierCode",
            label: "容器编码",
          },

          {
            prop: "statusName",
            label: "状态",
            width: 100,
          },
          {
            prop: "statusStartTime",
            label: "状态开始时间",
            formatter: function (row, column) {
              return moment(row.statusStartTime).format("YYYY-MM-DD");
            },
          },
          {
            prop: "dataStorageMedium",
            label: "存储载体",
            width: 80,
          },
          {
            prop: "tempNo",
            label: "临时编号",
          },
          {
            prop: "remark",
            label: "备注",
          },
        ],
      },
      fromTitle: "",
      actionType: 1,
      isShowBoxLock: false,
      boxLockForm: {
        carrierIds: [],
        from: null,
        to: null,
      },
      boxIds: [],
      readLockIdFrom: {
        isDone: false,
        show: false,
        lockId: [],
        time: 20,
        selectIds: [],
        boxId: undefined,
        isUpload: false
      }
    };
  },
  components: {
    user
  },
  mounted() {

    //容器类型
    // enumscontainerType().then((res) => {
    //   this.containerType = res.data;
    // });
    //生产厂商
    enumsmanufacturer().then((res) => {
      this.manuFacturerOpit = res.data;
    });
    //状态
    enumscarrierStatus().then((res) => {
      this.statusOption = res.data;
    });
    this.getList();
    this.getList2()
  },
  methods: {
    getUserName() {
      let str = this.fingerList.map(item => {
        return item.nickName
      })
      if (str.length > 1) {
        str = str.join(",")
      } else {
        str = str.toString()
      }
      return str
    },
    // 录入指纹
    addFingerPrintAction() {
      if (this.idsUser.length === 0) {
        this.$alert("请选择用户", "提示", {type: "warning"});
      } else if (this.idsUser.length > 1) {
        this.$alert("请选择单个用户", "提示", {type: "warning"});
      } else {
        let selectId = this.idsUser[0];
        addFingerPrint(selectId).then(result => {
          if (result.msg === "操作成功") {
            this.$notify(
                {
                  title: "成功",
                  message: "录入指纹成功",
                  type: "success",
                  duration: 2000
                }
            )
            this.addFingerPrintToKeyAction()
          } else {
            this.$notify(
                {
                  title: "失败",
                  message: result.msg,
                  type: "error",
                  duration: 2000
                }
            )
          }
        })

      }
    },
    //分配钥匙权限
    addFingerPrintToKeyAction() {
      if (this.idsUser.length === 0) {
        this.$notify(
            {
              title: "警告",
              message: "请选择用户",
              type: "warning",
            }
        )
        return
      }
      if (this.idsUser.length > 1) {
        this.$notify(
            {
              title: "警告",
              message: "请选择单个用户",
              type: "warning",
            }
        )
        return
      } else {
        if (this.fingerList.some(item => {
          return item.fingerFea === '0'
        })) {
          this.$notify(
              {
                title: "警告",
                message: "该用户为录入指纹请先录入指纹",
                type: "warning",
              }
          )
          return
        }
        if (!this.boxLockForm.to) {
          this.$notify(
              {
                title: "警告",
                message: "请选择结束时间",
                type: "warning",
              }
          )
          return
        }
        if (!this.boxLockForm.from) {
          this.$notify(
              {
                title: "警告",
                message: "请选择开始时间",
                type: "warning",
              }
          )
          return
        }
        this.loadingFinger = true
        addFingerToKey(this.idsUser[0]).then(result => {
          if (result.msg == "操作成功") {
            this.endBoxLockAction()
          } else {
            this.loadingFinger = false
            this.isShowBoxLock = false
            this.$notify(
                {
                  title: "失败",
                  message: result.msg,
                  type: "error",
                  duration: 2000
                }
            )
            console.log('123123')
          }
        })
      }

    },
    automatic() {
      if (this.fingerList.some(item => {
        return item.fingerFea === '0'
      })) {
        this.$notify(
            {
              title: "警告",
              message: "该用户未录入指纹,请手录入指纹",
              type: "warning",
            }
        )
        this.addFingerPrintAction()
      } else {
        this.addFingerPrintToKeyAction()
      }
    },
    closeFinger(...reset) {
      this.idsUser = reset[0]
      this.fingerList = reset[1]
      this.chooseUser = false
    },
    //写入按钮
    submitRfid() {
      if (this.rfidform.identifierCode.length % 4 != 0) {
        this.$message({
          message: '容器编码格式不对，写入的容器编码长度为4的整数倍！',
          type: 'warning'
        });
        return
      }
      let _that = this
      rfidWritOne({data: this.rfidform.identifierCode}).then(res => {
        const {code, msg} = res;
        if (code == 200) {
          _that.$modal.msgSuccess("写入成功");
          this.rowForm = []
          this.openRfid = false

        } else {
          _that.$modal.msgError(msg);
        }

        // this.rfidform.status = res.data
      }).catch((e) => {
        console.log('错误', e)
        // this.$modal.msgWarning('')
      })
    },
    rfidck() {
      if (!this.rowForm.length) {
        this.$message({
          message: '请勾选写入的容器',
          type: 'warning'
        });
        return
      } else if (this.rowForm.length > 1) {
        this.$message({
          message: '只能勾选一个的容器',
          type: 'warning'
        });
        return
      }
      this.rfidform = this.rowForm[0]
      this.chongxing()
      this.openRfid = true

    },
    chongxing() {
      rfidStatus().then(res => {
        let status = 0;
        console.log(res);
        if (!res.data) {
          //未安装驱动
          status = 1;
        } else {
          let msg = res.msg;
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
    // 表格头部弹出框隐藏事件触发
    // popoverHide() {
    //   this.dateRange = [];
    //   this.queryParams = {
    //     pageNum: 1,
    //     pageSize: 10,
    //     containerType: "",
    //     identifierCode: "",
    //     manufacturer: "",
    //     status: "",
    //   };
    // },
    recallTask() {
      this.$confirm("请在送销任务管理页面撤回 ", "提示", {
        type: "warning",
        showCancelButton: false,
        showConfirmButton: false
      })
    },
    // 扫码选择容器
    handleKeyPrintBox(e) {
      if (e.key.trim() == "Enter") {
        this.queryParams.identifierCode = this.printBoxform.input;
        this.loading = true;
        let parar = {
          scan: "Y",
          // identifierCode:this.printBoxform.input,
          ...this.queryParams,
          displayCancel: this.displayCancel ? "Y" : "N",
          startDate:
              this.dateRange == null || this.dateRange.length == 0
                  ? ""
                  : this.dateRange[0],
          endDate:
              this.dateRange == null || this.dateRange.length == 0
                  ? ""
                  : this.dateRange[1],
        };
        carrierlist(parar).then((response) => {
          this.tableData = response.rows;
          this.total = response.total;
          this.loading = false;
        });
        this.printBoxform.input = "";
        this.queryParams.identifierCode = null;
      }
    },
    //新增容器
    handleKeyUp(e) {
      if (e.key.trim() == "Enter") {
        this.submitForm();
      }
    },

    yincnag(name) {
      if (
          name == "decommissioned" ||
          name == "disposed" ||
          name == "damaged" ||
          name == "lost"
      ) {
        return true;
      } else {
        return false;
      }
    },
    openopen(e, lable) {
      this.tableData2 = [];
      this.open3 = true;
      this.title3 = lable;
      this.ea = e
      this.getList2();

    },
    getList2() {
      carrierlist({status: this.ea, ...this.queryParams2,state:2}).then((response) => {
        this.total2 = response.total
        this.tableData2 = response.rows;
      });
    },
    tableRowClassName({row, rowIndex}) {
      console.log(rowIndex === 0 && row.scan === "Y");
      if (rowIndex === 0 && row.scan === "Y") {
        return "successRow";
      }
      return "";
    },
    cucunzaiti() {
      this.printFlage = !this.printFlage;
      this.$nextTick(() => {
        this.printFlage && this.$refs.printBoxInput.focus();
      });
    },
    yichang(id) {
      this.form2 = {
        id,
        type: "damaged",
        remark: "",
        filingType: "Carrier",
      };
      this.open2 = true;
    },
    //录入锁id
    async addLockIdAction(id) {
      let result = await addLockId(id);
      if (result.msg !== "操作成功") {
        this.$notify(
            {
              title: '错误',
              message: result.msg,
              type: 'error'
            }
        );
      } else {
        this.$notify(
            {
              title: '成功',
              message: result.msg,
              type: 'success'
            }
        )
        this.getList()
      }

    },
    piliangyuyue() {
      if (this.multipleSelection.length == 0)
        return this.$modal.msgWarning("请选择要预约送销的数据");
      let arr = [];
      this.multipleSelection.forEach((item) => [arr.push(item.id)]);
      if (this.title3 == "批量预约送销") {
        carrierbatchUpdate(arr).then((res) => {
          const {code, msg} = res;
          if (code == 200) {
            this.$modal.msgSuccess("操作成功");
            this.getList2("inUse");
            this.getList();
            this.open3 = false;
          } else {
            this.$modal.error(msg);
          }
        });
      } else if (this.title3 == "生成送销任务") {
        deliveryadd({ids: arr.toString()}).then((res) => {
          const {code, msg} = res;
          if (code == 200) {
            this.$modal.msgSuccess("操作成功");
            this.getList2("scheduledForDisposal");
            this.getList();
            this.open3 = false;
          } else {
            this.$modal.error(msg);
          }
        });
      }
    },
    //鼠标移出
    tableblue(e, label) {
      carrierUpdateTempNo(e).then((res) => {
        const {code, msg} = res;
        if (code == 200) {
          this.$modal.msgSuccess(label);
          this.getList();
        } else {
          this.$modal.error(msg);
        }
      });
    },

    tableblue2(e, label) {
      carrierUpdateRemark(e).then((res) => {
        const {code, msg} = res;
        if (code == 200) {
          this.$modal.msgSuccess(label);
          this.getList();
        } else {
          this.$modal.error(msg);
        }
      });
    },
    handleSelectionChange(e) {
      this.multipleSelection = e;
    },
    handleALlBox(e) {
      this.boxIds = [];
      for (let item of e) {
        this.boxIds.push(item.id);
      }
      this.rowForm = e
    },
    addrong() {
      if (this.containerType.length > 0) {
        this.form.containerType = this.containerType[0].code;
      }
      if (this.manuFacturerOpit.length > 0) {
        this.form.manufacturer = this.manuFacturerOpit[0].code;
      }
      this.open = !this.open;
      this.$nextTick(() => {
        this.open && this.$refs.printInput.focus();
      });
    },
    submitForm2() {
      this.$refs["form2"].validate((valid) => {
        if (valid) {
          carrierDexceptionRepor(this.form2).then((response) => {
            this.$modal.msgSuccess("操作成功");
            this.open2 = false;
            this.getList();
          });
        }
      });
    },
    submitForm() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          if (this.form.deptId != undefined) {
            updateDept(this.form).then((response) => {
              this.$modal.msgSuccess("修改成功");
              this.getList();
            });
          } else {
            carrieradd(this.form).then((response) => {
              this.$modal.msgSuccess("新增成功");
              this.getList();
            });
          }
          setTimeout(() => {
            this.form.identifierCode = "";
          }, 1000);
        }
      });
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("searchForm");
      this.getList();
    },
    getList() {
      this.loading = true;
      let parar = {
        ...this.queryParams,
        displayCancel: this.displayCancel ? "Y" : "N",
        startDate:
            this.dateRange == null || this.dateRange.length == 0
                ? ""
                : this.dateRange[0],
        endDate:
            this.dateRange == null || this.dateRange.length == 0
                ? ""
                : this.dateRange[1]
      };
      carrierlist(parar).then((response) => {
        this.tableData = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    startInitBoxAction(id) {
      this.boxLockForm.carrierIds = [];
      this.boxLockForm.carrierIds.push(id);
      this.startFrom("初始化容器", 1)
    },

    // 停用 / 启用 / 注销容器
    qitingzhu(e, row) {
      let arr = {
        1: "停用将清空容器存储载体列表，请确保载体已全部取出",
        2: "请确认是否启用？",
        3: "请确认是否注销容器？",
        4: "预约送销后容器存储载体列表将锁定，请确保不再变动",
        5: "请确认是否撤回？"
      };
      let arr2 = {
        1: "outOfService",
        2: "inUse",
        3: "decommissioned",
        4: "scheduledForDisposal",
        5: "inUse"
      };
      if (e == 4) {
        carrierDetailsqueryDetailCount({id: row.id}).then((res) => {
          console.log(res);
          // if (res.data == 0 && row.containerType == "box") {
          //   this.$alert("请先登记载体", "提示", {
          //     showConfirmButton: false,
          //     showCancelButton: true,
          //     cancelButtonText: "关闭",
          //     type: "warning",
          //   });
          // } else {
          this.$confirm(arr[e], "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }).then(() => {
            let para = {
              id: row.id,
              status: arr2[e],
            };
            carrierupdate(para).then((res) => {
              const {code, msg} = res;
              if (code == 200) {
                this.$modal.msgSuccess("操作成功");
                this.getList();
              } else {
                this.$modal.error(msg);
              }
            });
          });
          // }
        });
      } else {
        this.$confirm(arr[e], "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          let para = {
            id: row.id,
            status: arr2[e],
          };
          carrierupdate(para).then((res) => {
            const {code, msg} = res;
            if (code == 200) {
              this.$modal.msgSuccess("操作成功");
              this.getList();
            } else {
              this.$modal.error(msg);
            }
          });
        });
      }
    },
    // 跳转载体存储管理
    jumpVector(e) {
      this.$router.push({path: "/capture/vector", query: e});
    },
    // 自动补齐容器编码
    querySearch(queryString, cb) {
      // var restaurants = loadAll();
      // var results = queryString
      //   ? restaurants.filter(this.createFilter(queryString))
      //   : restaurants;
      // // 调用 callback 返回建议列表的数据
      // cb(results);
    },
    createFilter(queryString) {
      return (restaurant) => {
        return (
            restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) ===
            0
        );
      };
    },
    // 选择补齐的容器编码
    handleSelect(item) {
      console.log(item);
    },
    printCodeAction() {
      if (this.boxIds.length === 0) {
        this.$notify(
            {
              title: '错误',
              message: "请选择容器",
              type: 'error'
            }
        )
        return;
      }
      if (this.boxIds.length > 1) {
        this.$notify(
            {
              title: '错误',
              message: "只能选择一个容器",
              type: 'error'
            }
        )
        return;
      }
      for (let item of this.tableData) {
        if (item.id === this.boxIds[0]) {
          printCarrierCode([item.id]).then((res) => {
            if (res.code === 200) {
              this.$notify(
                  {
                    title: '成功',
                    message: "打印成功",
                    type: 'success'
                  }
              )
            } else {
              this.$notify(
                  {
                    title: '错误',
                    message: res.msg,
                    type: 'error'
                  }
              )
            }
          })
        }
      }

    },
    startBoxLockAction() {
      if (!this.boxIds.length) {
        this.$notify(
            {
              title: '',
              message: "请选择箱子",
              type: 'warning'
            }
        )
        return
      }
      this.boxLockForm.carrierIds = this.boxIds;
      this.startFrom("分配开箱子权限", 2)
    },
    startFrom(title, actionType) {
      this.boxLockForm.to = null;
      this.isShowBoxLock = true;
      this.fromTitle = title;
      this.actionType = actionType;
      this.boxLockForm.from = moment().format("YYYY-MM-DD");
    },
    endBoxLockAction() {
      addLockAuth(this.boxLockForm).then(res => {
        if (res.code === 200) {
          this.$notify(
              {
                title: '成功',
                message: res.msg,
                type: 'success'
              }
          )
          this.loadingFinger = false
          this.isShowBoxLock = false
          this.boxIds = [];
          this.userList = []
          this.fingerList = []
          this.boxLockForm.carrierIds = [];
          this.$refs.tableCom.cancelSelection()
        } else {
          this.$notify(
              {
                title: '失败',
                message: result.msg,
                type: 'warning'
              }
          )
        }
      }).finally(() => {
        this.loadingFinger = false
        this.isShowBoxLock = false
      });
      // this.isShowBoxLock = false;
      // let result;
      // if (this.actionType === 2) {
      //   result = await addLockAuth(this.boxLockForm);
      //   this.boxIds = [];
      // } else {
      //   result = await initCarrier(this.boxLockForm.carrierIds[0], this.boxLockForm);
      //   this.resetQuery();
      // }
      // console.log(result)
      // if (result.msg === "操作成功") {
      //   this.$notify(
      //     {
      //       title: '成功',
      //       message: result.msg,
      //       type: 'success'
      //     }
      //   )

      // }
      // this.userList = []
      // this.fingerList = []
      // this.boxLockForm.carrierIds = [];
      // this.$refs.tableCom.cancelSelection()

    },
    startReadLockIdAction() {
      this.readLockIdFrom.isDone = true;
      setReadLock().then(e => {
        if (e.code === 200) {
          this.lockTime = e.data;
          console.log(this.lockTime);
          this.$notify(
              {
                title: '成功',
                message: "请用钥匙接触锁芯",
                type: 'success'
              }
          );
          this.startReadLockId();
        }
      }).finally(e => {
        this.readLockIdFrom.isDone = false;
      });
    },
    startReadLockId() {
      this.readLockIdFrom.show = true;
      this.readLockIdFrom.lockId = [];
    },
    getLockIds() {
      this.readLockIdFrom.isDone = true;
      getLockId(this.readLockIdFrom.time).then(e => {
        if (e.code === 200) {
          this.readLockIdFrom.lockId = e.data;
          this.$notify(
              {
                title: '成功',
                message: e.msg,
                type: 'success'
              }
          );
          if (e.data.length === 2) {
            this.readLockIdFrom.selectIds = [e.data[0], e.data[1]]
          }
        }
      }).finally(e => {
        this.readLockIdFrom.isDone = false;
      });
    },
    uploadLockId() {
      this.readLockIdFrom.isUpload = true;
      if (this.readLockIdFrom.selectIds.length === 0) {
        this.$notify(
            {
              title: '失败',
              message: "请选择锁号",
              type: 'error'
            }
        )
        return
      }
      if (!this.readLockIdFrom.boxId) {
        this.$notify(
            {
              title: '失败',
              message: "请选择收缴箱",
              type: 'error'
            }
        )
        return
      }
      addLockIdByList(this.readLockIdFrom.boxId, this.readLockIdFrom.selectIds).then(e => {
        if (e.code === 200) {
          this.$notify(
              {
                title: '成功',
                message: e.msg,
                type: 'success'
              }
          );
          if (this.readLockIdFrom.lockId.length === this.readLockIdFrom.selectIds.length) {
            this.comUploadLockId();
          }
          this.readLockIdFrom.selectIds = [];
        } else {
          this.$notify(
              {
                title: '失败',
                message: e.msg,
                type: 'error'
              }
          )
        }
      }).finally(e => {
        this.readLockIdFrom.isUpload = false;
      })
    },
    //完成上传锁号
    comUploadLockId() {
      this.readLockIdFrom.show = false;
      this.getList();
    },
  },

};
</script>

<style lang="scss">
// ::v-deep .storageCarrier .el-textarea__inner,
// ::v-deep .storageCarrier .el-input__inner {
//   border: none !important;
// }

.action {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.successRow {
  background: #f0f9eb !important;
}

.inline-input {
  width: 180px;
}

.helpImage {
  width: 100%;
  height: 300px;
  padding: 10px;
  border: 1px solid #e4e7ed;
}
</style>
