<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入名称" clearable />
      </el-form-item>

      <el-form-item label="ip地址" prop="ip">
        <el-input v-model="queryParams.ip" placeholder="请输入ip地址" clearable />
      </el-form-item>
      <el-form-item label="连接状态" prop="connectStatus">
        <el-select v-model="queryParams.connectStatus" placeholder="请选择状态">
          <el-option v-for="item in connectStatus" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="品牌" prop="brand">
        <el-input v-model="queryParams.brand" placeholder="请输入品牌" clearable />
      </el-form-item>
      <el-form-item label="型号" prop="model">
        <el-input v-model="queryParams.model" placeholder="请输入型号" clearable />
      </el-form-item>
      <el-form-item label="负责人" prop="staffId">
        <el-select filterable placeholder="请选择负责人" v-model="queryParams.staffId" clearable>
          <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
            :value="item.userId">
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
          v-hasPermi="['carrier:camera:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single" @click="handleUpdate"
          v-hasPermi="['carrier:camera:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['carrier:camera:remove']">删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:camera:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="cameraList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column v-for="item in column" :key="item.prop" :label="item.label" :prop="item.prop"
        :formatter="item.formatter">
      </el-table-column>
      <el-table-column fixed="right" label="操作" align="center" width="150">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handlePlay(scope.row)">直播</el-button>
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:camera:edit']">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:camera:remove']">删除</el-button>
          <el-button size="mini" type="text" icon="el-icon-video-camera-solid"
            @click="openCamera(scope.row)">关联设备</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />
    <div class="videocss">
    </div>
    <!-- 添加或修改摄像头信息对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" append-to-body>
      <el-form class="class_form" ref="form" :model="form" :rules="rules" label-width="120px" :inline="true">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择类型">
            <el-option v-for="dict in carrCameraType" :key="dict.dictValue" :label="dict.dictLabel"
              :value="dict.dictValue"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="摄像头所在区域" prop="locationIds">
          <el-cascader v-model="form.locationIds" :options="areaOptions" @change="handleAreaChange" :disabled="disabled"
            :props="{
              checkStrictly: true,
              label: 'regionName',
              value: 'id',
            }" clearable></el-cascader>
        </el-form-item>
        <el-form-item label="连接状态" prop="connectStatus" v-if="dialogEdit">
          <el-select v-model="form.connectStatus" placeholder="请选择状态">
            <el-option v-for="item in connectStatus" :key="item.dictValue" :label="item.dictLabel"
              :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备启用状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option v-for="item in deviceStatus" :key="item.dictValue" :label="item.dictLabel"
              :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="ip地址" prop="ip">
          <el-input v-model="form.ip" placeholder="请输入ip地址" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input v-model="form.port" placeholder="请输入端口" />
        </el-form-item>
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="连接方式" prop="connectType">
          <el-select v-model="form.connectType" placeholder="请选择连接方式">
            <el-option v-for="dict in carrCameraConnectType" :key="dict.dictValue" :label="dict.dictLabel"
              :value="dict.dictValue"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="品牌" prop="brand">
          <el-input v-model="form.brand" placeholder="请输入品牌" />
        </el-form-item>
        <el-form-item label="型号" prop="model">
          <el-input v-model="form.model" placeholder="请输入型号" />
        </el-form-item>
        <el-form-item label="负责人" prop="staff">
          <el-select filterable placeholder="请选择负责人" v-model="form.staffId" @change="selectUserChange"
            :disabled="disabled" clearable>
            <el-option v-for="item in seletUser" :key="item.userId" :label="`${item.nickName} (${item.userName})`"
              :value="item.userId">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog style="text-align: center;" title="监控直播" :visible.sync="videoShow" width="50%"
      :before-close="dialogBeforeClose">
      <div style="display: flex; justify-content: space-between; padding-bottom: 10px;">
        <div>摄像头名称：{{ videoName }}</div>
        <div>区域：{{ videoArea }}</div>
      </div>
      <div class="video-container">
        <video id="video" controls autoplay muted></video>
      </div>
    </el-dialog>
    <!-- 关联摄像头 -->
    <el-dialog title="关联摄像头" :visible.sync="dialogVisible" :width="getWidth()" @close="cancelBindCamera">
      <el-form :model="cameraForm" label-width="80px">
        <el-form-item label="区域">
          <el-cascader v-model="cameraForm.areaId" :options="areaOptions" :props="{
            checkStrictly: true,
            label: 'regionName',
            value: 'id'
          }" @change="areaChange" clearable></el-cascader>
        </el-form-item>
        <el-form-item label="在位柜">
          <el-select v-model="cameraForm.cablentId" placeholder="请选择" @change="cabientChage">
            <el-option v-for="item in cabintOpt" :key="item.id" :label="item.cabinetName" :value="item.id">
            </el-option>
          </el-select>
          <el-card style="width: 100%;margin-top: 10px" v-show="cabinetShow.length">
            <div slot="header" class="clearfix">
              <span>已选择在位柜</span>
            </div>
            <div style="display: flex;border:1px dashed #DCDFE6 ;flex-flow: row wrap;padding: 5px;">
              <p style="display: block;height: 15px; margin: 0 !important;color: #606266;margin-left: 10px;line-height: normal !important;"
                v-for="(item, index) in cabinetShow" :key="index">
                <span style="display: inline-block;line-height: 10px;font-size: 12px;">{{ item.label }}</span>
                <i class="el-icon-circle-close" style="font-size: 12px;cursor: pointer;"
                  @click="cleareCabinet(index)"></i>
              </p>
            </div>
            <p style="color:#F56C6C;font-size: 10px;">*修改已选择在位柜，先删除展示框中错误的在位柜，再重新选择</p>
          </el-card>
        </el-form-item>
        <el-form-item label="通道门">
          <el-select v-model="cameraForm.inDoorId" placeholder="请选择" @change="indoorChage">
            <el-option v-for="item in inDoorOpt" :key="item.value" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
          <el-card style="width: 100%;margin-top: 10px"  v-show="doorListShow.length">
            <div slot="header" class="clearfix">
              <span>已选择通道门</span>
            </div>
            <div style="display: flex;border:1px dashed #DCDFE6 ;flex-flow: row wrap;padding: 5px;">
              <p style="display: block;height: 15px; margin: 0 !important;color: #606266;margin-left: 10px;line-height: normal !important;"
                v-for="(item, index) in doorListShow" :key="index">
                <span style="display: inline-block;line-height: 10px;font-size: 12px;">{{ item.label }}</span>
                <i class="el-icon-circle-close" style="font-size: 12px;cursor: pointer;"
                  @click="cleareIndoor(index)"></i>
              </p>
            </div>
            <p style="color:#F56C6C;font-size: 10px;">*修改已选择通道门，先删除展示框中错误的通道门，再重新选择</p>
          </el-card>
        </el-form-item>
      </el-form>


      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelBindCamera">取 消</el-button>
        <el-button type="primary" @click="submitBindCamera">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { 
  listCamera, getCamera, delCamera, addCamera, 
  updateCamera, getWebrtcConfig,getCabinetByLocationId,
  getIndoorByLocationId,connectionDevice,getCameraCorrelation } from "@/api/carrier/camera";
import { listLocation } from "@/api/carrier/location";
import { getParentsById } from "@/utils/ruoyi.js";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";

export default {
  name: "Camera",
  data() {
    return {
      doorListShow:[],
      inDoorOpt:[],
      cabintOpt: [],
      cameraForm: {},
      cabinetShow: [],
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
      // 摄像头信息表格数据
      cameraList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      videoShow: false,
      videoName: '',
      videoArea: '',
      webRtcServer: null,
      disabled: false,
      dialogEdit: false,
      carrCameraStatus: [],
      carrCameraType: [],
      carrCameraConnectType: [],
      seletUser: [],
      column: [
        { label: '名称', prop: 'name' },
        { label: 'ip地址', prop: 'ip' },
        {
          label: '连接状态', prop: 'connectStatus', formatter: (row) => {
            return this.connectStatus.find(item => item.dictValue == row.connectStatus)?.dictLabel || ''
          }
        },
        {
          label: '启用状态', prop: 'status', formatter: (row) => {
            return this.deviceStatus.find(item => item.dictValue == row.status)?.dictLabel || ''
          }
        },
        {
          label: '类型', prop: 'type', formatter: (row) => {
            return this.carrCameraType.find(item => item.dictValue === row.type)?.dictLabel || ''
          }
        },
        {
          label: '区域', prop: 'locationName'
        },
        {
          label: '连接方式', prop: 'connectType', formatter: (row) => {
            return this.carrCameraConnectType.find(item => item.dictValue === row.connectType)?.dictLabel || ''
          }
        },
        { label: '端口', prop: 'port' },
        { label: '用户名', prop: 'username' },
        { label: '密码', prop: 'password' },
        { label: '品牌', prop: 'brand' },
        { label: '型号', prop: 'model' },
        { label: '负责人', prop: 'staff' },
        { label: '备注', prop: 'remark' },
      ],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        type: null,
        location: null,
        connectType: null,
        connectStatus: null,
        ip: null,
        port: null,
        username: null,
        password: null,
        status: null,
        brand: null,
        model: null,
        staffId: null,
      },
      // 表单参数
      form: {},
      areaOptions: [],
<<<<<<< HEAD
      locationOptions: [],
      deviceStatus: [],
      connectStatus: [],
      disabled: false,
=======
      locationOptions:[],
      deviceStatus:[],
      connectStatus:[],
>>>>>>> f93d4655567105aa7f5f4376b9d24fb09b2bfe4b
      // 表单校验
      rules: {
        name: [
          { required: true, message: "名称不能为空", trigger: "blur" }
        ],
        type: [
          { required: true, message: "类型不能为空", trigger: "change" }
        ],
        locationIds: [
          { required: true, message: "摄像头所在区域不能为空", trigger: "change" }
        ],
        connectType: [
          { required: true, message: "连接方式不能为空", trigger: "change" }
        ],
        ip: [
          { required: true, message: "ip地址不能为空", trigger: "blur" }
        ],
        port: [
          { required: true, message: "端口不能为空", trigger: "blur" }
        ],
        connectStatus: [
          { required: true, message: "连接状态不能为空", trigger: "change" }
        ],
        username: [
          { required: true, message: "用户名不能为空", trigger: "blur" }
        ],
        password: [
          { required: true, message: "密码不能为空", trigger: "blur" }
        ],
        status: [
          { required: true, message: "状态不能为空", trigger: "change" }
        ],
        brand: [
          { required: true, message: "品牌不能为空", trigger: "blur" }
        ],
        model: [
          { required: true, message: "型号不能为空", trigger: "blur" }
        ],
        staff: [
          { required: true, message: "负责人不能为空", trigger: "change" }
        ],
      }
    };
  },
  async created() {
    await this.getlistLocation()
    // 监控摄像头类型
    this.carrCameraType = await this.getlistData('carr_camera_type')
    // 监控摄像头连接方式
    this.carrCameraConnectType = await this.getlistData('carr_camera_connect_type')
    // 监控摄像头状态
    // this.carrCameraStatus = await this.getlistData('carr_camera_status')
    this.connectStatus = await this.getlistData('connect_status')
    this.deviceStatus = await this.getlistData('device_status')
    this.getList();
    this.getlistUser();
  },
  watch:{
    'cabinetShow'(val){
      this.getWidth()
    },
    'doorListShow'(val){
      this.getWidth()
    }
  },
  methods: {
    getWidth(){
      if(this.cabinetShow.length || this.doorListShow.length){
        return '45%'
      }else if(!this.cabinetShow.length && !this.doorListShow.length){
        return '30%'
      }
    },
    cancelBindCamera(){
      this.doorListShow = []
      this.cabinetShow = []
      this.cabintOpt = []
      this.inDoorOpt = []
      this.cameraForm = {}
      this.dialogVisible = false
    },
    submitBindCamera(){
      this.$confirm('是都确认绑定摄像头?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let data = {
          cameraId: this.cameraForm.cameraId,
          cabinetIdList: this.cabinetShow.map(item => {
            return item.id
          }),
          indoorIdList: this.doorListShow.map(item => {
            return item.id
          })
        }
        this.postConnectionDevice(data)
      })
    },
    postConnectionDevice(data){
      connectionDevice(data).then(res=>{
        if (res.code == 200 && res.data === true) {
          this.$message({
            type: 'success',
            message: '绑定成功!'
          });
          this.cancelBindCamera()
        }
      })
    },
    cleareCabinet(e) {
      this.cabinetShow.splice(e, 1)
      this.cameraForm.cablentId = ""
    },
    cleareIndoor(e) {
      this.doorListShow.splice(e, 1)
      this.cameraForm.inDoorId = ""
    },
    cabientChage(e){
      let areaStr = this.cameraForm.areaId.map(item => {
        let arrayFindIndex = this.smallTree.findIndex(it => {
          return item == it.id
        }
        )
        if (arrayFindIndex != -1) {
          return this.smallTree[arrayFindIndex].regionName
        }
      })
      let cameraStr = this.cabintOpt.find(item => {
        return item.id == this.cameraForm.cablentId
      })
      let str = [...areaStr, cameraStr.cabinetName].join("/")
      this.cabinetShow.push({
        label: str,
        id: this.cameraForm.cablentId
      })
    },
    indoorChage(e){
      let areaStr = this.cameraForm.areaId.map(item => {
        let arrayFindIndex = this.smallTree.findIndex(it => {
          return item == it.id
        }
        )
        if (arrayFindIndex != -1) {
          return this.smallTree[arrayFindIndex].regionName
        }
      })
      let cameraStr = this.inDoorOpt.find(item => {
        return item.id == this.cameraForm.inDoorId
      })
      let str = [...areaStr, cameraStr.name].join("/")
      this.doorListShow.push({
        label: str,
        id: this.cameraForm.inDoorId
      })
    },
    areaChange(e) {
      if ((Array.isArray(e) && !e.length) || !Array.isArray(e)) {
        this.doorListShow = []
        this.cabinetShow = []
        this.cabintOpt = []
        this.inDoorOpt = []
        this.cameraForm.cablentId = ""
        this.cameraForm.inDoorId = ""
      } else {
        this.getCabinetByLocationIds(e[e.length-1])
        this.getIndoorByLocationIds(e[e.length-1])
      }
     
    },
    openCamera(e) {
      this.cameraForm.cameraId = e.id
      
      this.cameraForm.areaId = getParentsById(this.areaOptions, e.locationId, 'id')
      this.getCabinetByLocationIds(e.locationId)
      this.getIndoorByLocationIds(e.locationId)
      this.getCameraCorrelations(e)
    },
    getCameraCorrelations(e){
      getCameraCorrelation(e.id).then(res=>{
        console.log(res,"查询摄像头绑定详情")
        this.dialogVisible = true
      })
    },
    getCabinetByLocationIds(e){
      getCabinetByLocationId(e).then(res=>{
        this.cabintOpt = res.data
      })
    },
    getIndoorByLocationIds(e){
      getIndoorByLocationId(e).then(res=>{
        this.inDoorOpt = res.data
      })
    },
    // 获取状态
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async getlistUser() {
      let req = await listUser({ pageNum: 1, pageSize: 9999 })
      this.seletUser = req.rows
    },
    selectUserChange(value) {
      this.form.staff = this.seletUser.find(item => item.userId === value).nickName
    },
    /** 查询摄像头信息列表 */
    getList() {
      this.loading = true;
      listCamera(this.queryParams).then(response => {
        this.cameraList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.dialogEdit = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        name: null,
        type: null,
        location: null,
        locationIds: null,
        locationId: null,
        connectType: null,
        ip: null,
        port: null,
        username: null,
        password: null,
        status: null,
        connectStatus: null,
        brand: null,
        model: null,
        staff: null,
        remark: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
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
    async handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加摄像头信息";
      let req = await listUser()
      this.seletUser = req.rows
    },
    /** 播放按钮操作 */
    async handlePlay(row) {
      this.videoShow = true
      this.videoName = row.name;
      this.videoArea = row.locationName;
      let req = await getWebrtcConfig()
      this.$nextTick(() => {
        this.webRtcServer = new WebRtcStreamer('video', `http://${req.msg}`);
        this.webRtcServer.connect(
          `rtsp://${row.username}:${row.password}@${row.ip + ':' + row.port}/ch1/main/av_stream`,
          null,
          "rtptransport=tcp&timeout=60",
          null
        );
      })
      // rtsp://admin:haikang123@39.100.138.242:8070/Streaming/Channels/201
      // `rtsp://${row.username}:${row.password}@${row.ip + ':' + row.port}/ch1/main/av_stream`,
    },
    dialogBeforeClose() {
      this.videoShow = false
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
      this.dialogEdit = true
      this.reset();
      const id = row.id || this.ids
      let req = await listUser()
      this.seletUser = req.rows
      getCamera(id).then(response => {
        response.data.connectStatus = response.data.connectStatus.toString()
        this.form = response.data;

<<<<<<< HEAD
        this.$set(this.form, 'locationIds', getParentsById(this.areaOptions, this.form.locationId, 'id'))
=======
        this.$set(this.form,'locationIds',getParentsById(this.areaOptions, this.form.locationId,'id'))
>>>>>>> f93d4655567105aa7f5f4376b9d24fb09b2bfe4b
        // this.form.locationIds = getParentsById(this.areaOptions, this.form.locationId,'id')
        this.open = true;
        this.title = "修改摄像头信息";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCamera(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCamera(this.form).then(response => {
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
        return delCamera(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/camera/export', {
        ...this.queryParams
      }, `camera_${new Date().getTime()}.xlsx`)
    },
    handleAreaChange(value) {
      if (value) {
        this.form.locationId = value[value.length - 1]
      }
    },
    async getlistLocation() {
      let res = await listLocation()
      this.locationOptions = res.rows || []
      this.smallTree = res.rows
      this.areaOptions = this.handleTree(res.rows);
    },
    responsibleChange(value) {
      this.form.responsiblePerson = this.seletUser.find(e => e.userId == value).userName
    }
  }
};
</script>
<style lang="scss" scoped>
.video-container {
  width: 100%;
  height: 100%;

  video {
    width: 100%;
    height: 100%;
  }
}
</style>
