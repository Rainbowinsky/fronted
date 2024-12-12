<template>
  <div class="app-container">
    <el-button type="primary" size="mini" @click="add(),type = 'add'">收缴柜信息登记</el-button>
    <el-button type="primary" size="mini" @click="openDistr">收缴柜分发</el-button>
    <TableComp style="margin-top:10px ;" ref="tableComp" :columnList="columnList" v-loading="loading"
               @handleSelectionChange="handleSelectionChange" :tableData="tableData">
      <template slot="status" scope="{scope}">
        {{ gettatus(scope.row) }}
      </template>
      <template slot="remark" scope="{scope}">
        <p>{{ scope.row.remark }}</p>
      </template>
      <template slot="action" scope="{scope}">
        <el-button size="mini" type="text" @click="edit(scope.row)">编辑
        </el-button>
        <el-popover placement="top" trigger="click">
          <el-select size="mini" v-model="scope.row.status" placeholder="请选择状态" style="width: 150px;">
            <el-option v-for="(item, index) in statusOption" :key="index" :label="item.info"
                       :value="item.code">
            </el-option>
          </el-select>
          <el-button size="mini" type="primary" style="float: right;margin-left: 5px;"
                     @click="editStatus(scope.row)">确定
          </el-button>
          <el-button slot="reference" size="mini" type="text" style="margin-left: 10px;">修改状态</el-button>
        </el-popover>

      </template>
    </TableComp>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
                :limit.sync="queryParams.pageSize" @pagination="getList"/>
    <el-dialog :title="type==='edit'?'收缴柜信息编辑':'收缴柜信息登记'" :visible.sync="addSync" width="60%"
               @close="cancel">
      <el-form ref="form" :model="form" label-width="120px" inline :rules="rules">
        <el-form-item label="收缴柜编码" prop="sn">
          <el-input style="width: 240px;" v-model="form.sn" placeholder="请输入收缴柜编码"></el-input>
        </el-form-item>
        <!-- <el-form-item label="rfid设备序列号" prop="rfidSn">
            <el-input style="width: 240px;" v-model="form.rfidSn" placeholder="请输入rfid设备序列号"></el-input>
        </el-form-item> -->
        <el-form-item label="部门名称" prop="deptName" v-if="type==='edit'">
          <el-input style="width: 240px;" v-model="form.deptName" placeholder="请输入部门名称"></el-input>
        </el-form-item>
        <el-form-item label="负责人" prop="leaderName" v-if="type==='edit'">
          <el-input style="width: 240px;" v-model="form.leaderName" placeholder="请输入负责人"></el-input>
        </el-form-item>
        <el-form-item label="办公室" prop="officeName" v-if="type==='edit'">
          <el-input style="width: 240px;" v-model="form.officeName" placeholder="请输入办公室"></el-input>
        </el-form-item>

        <el-form-item label="联系电话" prop="phone" v-if="type==='edit'">
          <el-input style="width: 240px;" v-model="form.phone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="生产厂商" prop="manufacturer">
          <el-select style="width: 240px;" v-model="form.manufacturer" placeholder="请选择生产厂商">
            <el-option v-for="(item, index) in manuOptions" :key="index" :label="item.info"
                       :value="item.code">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <el-input style="width: 240px;" v-model="form.remark" type="textarea" :rows="1"></el-input>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
                <el-button @click="cancel" size="mini">取 消</el-button>
                <el-button type="primary" @click="submit" size="mini">确 定</el-button>
            </span>
    </el-dialog>

    <el-dialog title="收缴柜分发" :visible.sync="distribute" width="60%" @close="cancel">
      <el-form ref="distrForm" :model="distrForm" label-width="120px" inline :rules="rulesDistr">
        <el-form-item label="部门名称" prop="deptName">
          <el-input style="width: 240px;" v-model="distrForm.deptName" placeholder="请输入部门名称"></el-input>
        </el-form-item>
        <el-form-item label="负责人" prop="leaderName">
          <el-input style="width: 240px;" v-model="distrForm.leaderName" placeholder="请输入负责人"></el-input>
        </el-form-item>
        <el-form-item label="办公室" prop="officeName">
          <el-input style="width: 240px;" v-model="distrForm.officeName" placeholder="请输入办公室"></el-input>
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input style="width: 240px;" v-model="distrForm.phone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
                <el-button @click="cancel" size="mini">取 消</el-button>
                <el-button type="primary" size="mini" @click="submitDistr">确 定</el-button>
            </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  enumsmanufacturer
} from "@/api/capture";
import {
  list,
  addOrEdit,
  collectionBoxStatus,
  editCollectionBoxStatus
} from "@/api/cabManage";
// import MediumType from "../mediumType/index.vue";

export default {
  // components: {MediumType},
  data() {
    return {
      type: 'add',
      multipleSelection: [],
      rulesDistr: {
        deptName: [
          {required: true, message: '请输入部门名称', trigger: 'blur'},
        ], leaderName: [
          {required: true, message: '请输入负责人', trigger: 'blur'},
        ], officeName: [
          {required: true, message: '请选择办公室', trigger: 'blur'},
        ], phone: [
          {required: true, message: '请选择联系电话', trigger: 'blur'},
        ]
      },
      distrForm: {
        useRfidType: 1,
        type: 1,
      },
      distribute: false,
      statusOption: [],
      loading: false,
      rules: {
        sn: [
          {required: true, message: '请输入收缴箱编码', trigger: 'blur'},
        ], rfidSn: [
          {required: true, message: '请输入rfid设备序列号', trigger: 'blur'},
        ], manufacturer: [
          {required: true, message: '请选择生产厂商', trigger: 'blur'},
        ]
      },
      manuOptions: [],
      form: {
        useRfidType: 1,
        type: 1,
        manufacturer: "hsd"
      },
      addSync: false,
      queryParams: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableData: [],
      columnList: {
        simple: [
          {
            type: "selection",
            width: "55",
          },
          {
            prop: "sn",
            label: "收缴箱编码",
          },
          {
            prop: "type",
            label: "类型",
            //sortable: true
          },
          {
            prop: "manufacturer",
            label: "生产厂商",
            //sortable: true
          },
          {
            prop: "leaderName",
            label: "负责人",
          },
          {
            prop: "deptName",
            label: "部门",
          },
          {
            prop: "officeName",
            label: "办公室",
          },
          {
            prop: "phone",
            label: "联系电话",
            //sortable: true
          }
        ],
        slot: [
          {
            prop: "status",
            label: "状态",
            align: "center",
          },
          {
            prop: "remark",
            label: "备注",
            //sortable: true
          },
          {
            prop: "action",
            label: "操作",
            align: "center",
          },
        ],
      }
    }
  },
  created() {
    this.geLtist()
    this.getCollectionBoxStatus()
  },
  methods: {
    submitDistr() {
      this.$refs['distrForm'].validate((valid) => {
        if (valid) {
          let {deptName, leaderName, officeName, phone} = this.distrForm
          let params = this.multipleSelection.map(item => {
            item.deptName = deptName
            item.leaderName = leaderName
            item.officeName = officeName
            item.phone = phone
            return item
          })
          this.getAddOrEdit(...params)
        } else {
          return false;
        }
      });
    },
    openDistr() {
      if (!this.multipleSelection.length) {
        this.$message({
          message: '请选择分发数据!',
          type: 'warning'
        });
        return
      } else if (this.multipleSelection.length > 1) {
        this.$message({
          message: '一次只能分发一个柜子',
          type: 'warning'
        });
        return
      }
      this.distribute = true
    },
    gettatus(e) {
      let value = this.statusOption.filter(item => {
        return item.code === e.status
      })
      return value[0].info
    },
    editStatus(e) {
      let params = {
        status: e.status
      }
      console.log(e.status)
      // editCollectionBoxStatus(e.id, params).then(res => {
      //   if (res.code === 200) {
      //     this.$message({
      //       message: '修改成功',
      //       type: 'success'
      //     });
      //     this.getList()
      //   }
      // })
    },
    // 编辑
    edit(e) {
      this.type = 'edit'
      this.form = e
      this.add()
    },
    // 取消新增\修改弹窗
    cancel() {
      this.form = {
        useRfidType: 1,
        type: 1,
        manufacturer: "hsd"
      }
      this.distrForm = {
        useRfidType: 1,
        type: 1
      }
      this.distribute = false
      this.addSync = false
      this.$refs.tableComp.cancelSelection()
    },
    // 新增
    submit() {
      this.$refs['form'].validate((valid) => {
        if (valid) {
          this.getAddOrEdit(this.form)
        } else {
          return false;
        }
      });
    },
    add() {
      this.addSync = true
      //生产厂商
      enumsmanufacturer().then((res) => {
        this.manuOptions = res.data;
      });
    },
    getAddOrEdit(e) {
      addOrEdit(e).then(res => {
        if (res.code === 200) {
          this.$message({
            message: '操作成功',
            type: 'success'
          });
          this.cancel()
          this.getList()
        }

      })
    },
    handleSelectionChange(e) {
      this.multipleSelection = e
    },
    getList() {
      this.loading = true
      list(this.queryParams).then(res => {
        this.tableData = res.rows
        this.total = res.total
        this.loading = false
      })
    },
    getCollectionBoxStatus() {
      collectionBoxStatus().then(res => {
        this.statusOption = res.data.map(item => {
          item.code = parseInt(item.code)
          return item
        })
        console.log(res)
      })
    }
  }
}


</script>
