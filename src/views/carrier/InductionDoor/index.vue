<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="设备sn" prop="sn">
        <el-input
          v-model="queryParams.sn"
          placeholder="请输入设备sn"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="ip地址" prop="ip">
        <el-input
          v-model="queryParams.ip"
          placeholder="请输入ip地址"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="品牌" prop="brand">
        <el-input
          v-model="queryParams.brand"
          placeholder="请输入品牌"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="型号" prop="model">
        <el-input
          v-model="queryParams.model"
          placeholder="请输入型号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="通道号" prop="channel">
        <el-input
          v-model="queryParams.channel"
          placeholder="请输入通道号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="设备名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入设备名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['carrier:InductionDoor:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['carrier:InductionDoor:edit']"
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
          v-hasPermi="['carrier:InductionDoor:remove']"
        >删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['carrier:InductionDoor:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="InductionDoorList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="设备名称" align="center" prop="name" />
      <el-table-column label="设备sn" align="center" prop="sn" />
      <el-table-column label="关联摄像头" align="center" prop="cameraName" />
      <!-- <el-table-column label="所在区域" align="center" prop="location" /> -->
      <el-table-column label="ip地址" align="center" prop="ip" />
      <el-table-column label="端口" align="center" prop="port" />
      <el-table-column label="品牌" align="center" prop="brand" />
      <el-table-column label="型号" align="center" prop="model" />
      <el-table-column label="通道号" align="center" prop="channel" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['carrier:InductionDoor:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['carrier:InductionDoor:remove']"
          >删除</el-button>
          <el-button size="mini" type="text" icon="el-icon-video-camera-solid"
          @click="openCamera(scope.row)">关联摄像头</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改通道门对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="55%" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px" :inline="true">
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="form.name" style="width: 240px;" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备sn" prop="sn">
          <el-input v-model="form.sn" style="width: 240px;" placeholder="请输入设备sn" />
        </el-form-item>
        <el-form-item label="区域" prop="locationId">
          <el-cascader style="width: 240px;" v-model="form.locationId" :options="areaOptions" @change="handleAreaChange"
            :disabled="disabled" :props="{
              checkStrictly: true,
              label: 'regionName',
              value: 'id',
            }" clearable></el-cascader>
        </el-form-item>
        <el-form-item label="关联摄像头" prop="cameraId">
          <el-select style="width: 240px;" v-model="form.cameraId" @change="changeCamera" placeholder="请选择摄像头">
              <el-option
              v-for="item in cameraOption"
              :key="item.id"
              :label="item.name"
              :value="item.id"
              >
              </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="ip地址" prop="ip">
          <el-input style="width: 240px;" v-model="form.ip" placeholder="请输入ip地址" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input style="width: 240px;" v-model="form.port" placeholder="请输入端口" />
        </el-form-item>
        <el-form-item label="通道号" prop="channel">
          <el-input style="width: 240px;" v-model="form.channel" placeholder="请输入通道号" />
        </el-form-item>
        <el-form-item label="品牌" prop="brand">
          <el-input style="width: 240px;" v-model="form.brand" placeholder="请输入品牌" />
        </el-form-item>
        <el-form-item label="型号" prop="model">
          <el-input style="width: 240px;" v-model="form.model" placeholder="请输入型号" />
        </el-form-item>
      </el-form>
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
  </div>
</template>

<script>
import { 
  listInductionDoor, getInductionDoor, delInductionDoor, 
  addInductionDoor, updateInductionDoor,selectLocationCameraList,
  getCameraListByCabinetId, connectionCamera
} from "@/api/carrier/InductionDoor";
import { listLocation } from "@/api/carrier/location";
import { listCamera } from "@/api/carrier/camera";
import { getParentsById } from "@/utils/ruoyi.js";
export default {
  name: "InductionDoor",
  data() {
    return {
      smallTree:[],
      areaOptions: [],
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
      // 通道门表格数据
      InductionDoorList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      cameraOption:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        sn: null,
        location: null,
        ip: null,
        port: null,
        brand: null,
        model: null,
        channel: null,
        status: null,
        izLive: null,
        izDelete: null,
        name: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        sn: [
          { required: true, message: "sn不能为空", trigger: "blur" }
        ],
        ip: [
          { required: true, message: "ip地址不能为空", trigger: "blur" }
        ],
        port: [
          { required: true, message: "端口不能为空", trigger: "blur" }
        ],
        cameraId:[
          { required: true, message: "关联摄像头不能为空", trigger: "change" }
        ],
        locationId:[
          { required: true, message: "区域不能为空", trigger: "change" }
        ],
        // brand:[
        //   { required: true, message: "品牌不能为空", trigger: "blur" }
        // ],
        // model: [
        //   { required: true, message: "型号不能为空", trigger: "blur" }
        // ],
        channel: [
          { required: true, message: "通道号不能为空", trigger: "blur" }
        ],
        name: [
          { required: true, message: "名称不能为空", trigger: "blur" }
        ],
        
      }
    };
  },
  async created() {
    await this.getlistLocation()
    this.getList();
    this.getListCamera();
  },
  methods: {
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
    /** 查询通道门列表 */
    getList() {
      this.loading = true;
      listInductionDoor(this.queryParams).then(response => {
        this.InductionDoorList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        sn: null,
        ip: null,
        port: null,
        cameraId: null,
        brand: null,
        model: null,
        channel: null,
        name: null,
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
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    getListCamera() {
      listCamera().then(response => {
        this.cameraOption = response.rows;
      });
    },
    changeCamera(value) {
      this.form.cameraName = this.cameraOption.find(item => item.id == value)?.name;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.open = true;
      this.title = "添加通道门";
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getInductionDoor(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改通道门";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateInductionDoor(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addInductionDoor(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除？').then(function() {
        return delInductionDoor(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('carrier/InductionDoor/export', {
        ...this.queryParams
      }, `InductionDoor_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
