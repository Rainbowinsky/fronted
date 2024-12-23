<template>
  <div class="app-container">

    <!--用户数据-->
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="用户名称" prop="userName">
        <el-input
            v-model="queryParams.userName"
            placeholder="请输入用户名称"
            clearable
            style="width: 240px"
            @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="userList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" align="center">
        <template #scope>
          <el-checkbox v-model="scope.row.checked" :disabled="scope.row.threePowersStatus==='W'"/>
        </template>
      </el-table-column>
      <el-table-column label="序号" align="center" type="index"/>
      <el-table-column label="用户名称" align="center" key="userName" prop="userName" v-if="columns[0].visible"
                       :show-overflow-tooltip="true"/>
      <el-table-column label="用户昵称" align="center" key="nickName" prop="nickName" v-if="columns[1].visible"
                       :show-overflow-tooltip="true"/>
      <!-- <el-table-column label="部门" align="center" key="deptName" prop="dept.deptName" v-if="columns[2].visible" :show-overflow-tooltip="true" /> -->
      <el-table-column label="手机号码" align="center" key="phonenumber" prop="phonenumber" v-if="columns[3].visible"
                       width="120"/>
      <el-table-column label="指纹信息" align="center" width="120">
        <template slot-scope="scope">
          <span :style="{color: !!scope.row.fingerFea && scope.row.fingerFea!=='0'  ? 'green':'red'}"> {{
              !!scope.row.fingerFea && scope.row.fingerFea !== '0' ? `已录入` : '未录入'
            }}</span>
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
  </div>

</template>

<script>
import {
  listUser,
  getUser,
  delUser,
  addUser,
  updateUser,
  resetUserPwd,
  changeUserStatus,
  deptTreeSelect
} from "@/api/system/user";
import {listRole} from '@/api/system/role'
import {getToken} from "@/utils/auth";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import {addFingerPrint, addFingerToKey} from "@/api/lock";
import {green, red} from "chalk";

export default {
  name: "User",
  dicts: ['sys_normal_disable', 'sys_user_sex'],
  components: {Treeselect},
  data() {
    return {
      fingerList: [],
      helpList: [
        {
          btnTitle: "搜索",
          title: "在输入搜索条件后车查询用户",
          imgUrl: require("@/assets/images/help/user/sousuo.png"),
        },
        {
          btnTitle: "重置",
          title: "可重置搜索条件",
          imgUrl: require("@/assets/images/help/user/chongzhi.png"),
        },
        {
          btnTitle: "新增",
          title: "可手动添加用户信息",
          imgUrl: require("@/assets/images/help/user/xinzeng.png"),
        },
        {
          btnTitle: "删除",
          title: "可批量删除用户",
          imgUrl: require("@/assets/images/help/user/piliangshanchu.png"),
        },
        {
          btnTitle: "导入",
          title: "可导入xls,xlsx格式的文件中的用户信息(若无模板，可点击下载下载模板下载)",
          imgUrl: require("@/assets/images/help/user/daoru.png"),
        },
        {
          btnTitle: "导出",
          title: "可批量导出用户信息",
          imgUrl: require("@/assets/images/help/user/daochu.png"),
        },
        {
          btnTitle: "状态",
          title: "可更改用户状态",
          imgUrl: require("@/assets/images/help/user/zhuangtai.png"),
        },
        {
          btnTitle: "修改",
          title: "可修改用户信息",
          imgUrl: require("@/assets/images/help/user/xiugai.png"),
        },
        {
          btnTitle: "删除",
          title: "可单个删除用户信息",
          imgUrl: require("@/assets/images/help/user/shanchu.png"),
        }, {
          btnTitle: "更多(重置密码)",
          title: "可重置用户密码",
          imgUrl: require("@/assets/images/help/user/chongzhimima.png"),
        }, {
          btnTitle: "更多(分配角色)",
          title: "可重新分配用户角色",
          imgUrl: require("@/assets/images/help/user/fenpeijuese.png"),
        }
      ],
      help: false,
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
      // 用户表格数据
      userList: null,
      // 弹出层标题
      title: "",
      // 部门树选项
      deptOptions: undefined,
      // 是否显示弹出层
      open: false,
      // 部门名称
      deptName: undefined,
      // 默认密码
      initPassword: undefined,
      // 日期范围
      dateRange: [],
      // 岗位选项
      postOptions: [],
      // 角色选项
      roleOptions: [],
      // 表单参数
      form: {},
      defaultProps: {
        children: "children",
        label: "label"
      },
      // 用户导入参数
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 0,
        // 设置上传的请求头部
        headers: {Authorization: "Bearer " + getToken()},
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/user/importData"
      },
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        userName: undefined,
        phonenumber: undefined,
        status: undefined,
        deptId: undefined
      },
      // 列信息
      columns: [
        {key: 0, label: `用户名称`, visible: true},
        {key: 1, label: `用户昵称`, visible: true},
        {key: 2, label: `部门`, visible: true},
        {key: 3, label: `手机号码`, visible: true},
        {key: 4, label: `审批操作`, visible: true},
        {key: 5, label: `审批状态`, visible: true},
        {key: 6, label: `状态`, visible: true},
        {key: 7, label: `创建时间`, visible: true}
      ],
      // 表单校验
      rules: {
        userName: [
          {required: true, message: "用户名称不能为空", trigger: "blur"},
          {min: 2, max: 20, message: '用户名称长度必须介于 2 和 20 之间', trigger: 'blur'}
        ],
        nickName: [
          {required: true, message: "用户昵称不能为空", trigger: "blur"}
        ],
        password: [
          {required: true, message: "用户密码不能为空", trigger: "blur"},
          {min: 5, max: 20, message: '用户密码长度必须介于 5 和 20 之间', trigger: 'blur'}
        ],
        email: [
          {
            type: "email",
            message: "请输入正确的邮箱地址",
            trigger: ["blur", "change"]
          }
        ],
        phonenumber: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: "请输入正确的手机号码",
            trigger: "blur"
          }
        ]
      },
      isEndFingerPrintAction: false,
      isEndAddFingerPrintToKeyAction: false
    };
  },
  watch: {
    // 根据名称筛选部门树
    deptName(val) {
      this.$refs.tree.filter(val);
    }
  },
  created() {
	listRole({pageNum: -1, pageSize: 100000}).then(response => {
	    // this.roleList = response.rows
		this.roleOptions = response.rows;
	})
    this.getList();
    this.getDeptTree();
    this.getConfigKey("sys.user.initPassword").then(response => {
      this.initPassword = response.msg;
    });
  },
  methods: {
    red,
    green,

    // 录入指纹
    addFingerPrintAction() {
      this.isEndFingerPrintAction = true;
      if (this.ids.length === 0) {
        this.$alert("请选择用户", "提示", {type: "warning"});
        this.isEndFingerPrintAction = false;
      } else if (this.ids.length > 1) {
        this.$alert("请选择单个用户", "提示", {type: "warning"});
        this.isEndFingerPrintAction = false;
      } else {
        let selectId = this.ids[0];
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
            for (let item of this.userList) {
              if (item.userId === selectId) {
                item.fingerFea = 1;
              }
            }
            this.$emit("closeFinger")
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
        }).finally(() => {
          this.isEndFingerPrintAction = false;
        });
      }
    },
    //分配钥匙权限
    addFingerPrintToKeyAction() {
      this.isEndAddFingerPrintToKeyAction = true;

      if (this.ids.length === 0) {
        this.$alert("请选择用户", "提示", {type: "warning"});
        this.isEndAddFingerPrintToKeyAction = false;
      } else if (this.ids.length > 1) {
        this.$alert("请选择单个用户", "提示", {type: "warning"});
        this.isEndAddFingerPrintToKeyAction = false;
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
          this.isEndAddFingerPrintToKeyAction = false;
          return
        }
        addFingerToKey(this.ids[0]).then(result => {
          if (result.msg == "操作成功") {
            this.$notify(
                {
                  title: "成功",
                  message: "人员权限分配成功",
                  type: "success",
                  duration: 2000
                }
            )
            this.$emit("closeFinger")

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
        }).finally(() => {
          this.isEndAddFingerPrintToKeyAction = false;
        });
      }

    },
    /** 查询用户列表 */
    getList() {
      this.loading = true;
      listUser(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
            this.userList = response.rows;
            this.total = response.total;
            this.loading = false;
          }
      );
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
      this.queryParams.deptId = data.id;
      this.handleQuery();
    },
    // 用户状态修改
    handleStatusChange(row) {
      let text = row.status === "0" ? "启用" : "停用";
      this.$modal.confirm('确认要"' + text + '""' + row.userName + '"用户吗？').then(function () {
        return changeUserStatus(row.userId, row.status);
      }).then(() => {
        this.$modal.msgSuccess(text + "成功");
      }).catch(function () {
        row.status = row.status === "0" ? "1" : "0";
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
        userId: undefined,
        deptId: undefined,
        userName: undefined,
        nickName: undefined,
        password: undefined,
        phonenumber: undefined,
        email: undefined,
        sex: undefined,
        status: "0",
        remark: undefined,
        postIds: [],
        roleIds: []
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
      this.dateRange = [];
      this.resetForm("queryForm");
      this.queryParams.deptId = undefined;
      this.$refs.tree.setCurrentKey(null);
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.fingerList = selection
      this.ids = selection.map(item => item.userId);
      this.single = selection.length != 1;
      this.multiple = !selection.length;
      this.$emit("closeFinger", this.ids, this.fingerList)
    },
    // 更多操作触发
    handleCommand(command, row) {
      switch (command) {
        case "handleResetPwd":
          this.handleResetPwd(row);
          break;
        case "handleAuthRole":
          this.handleAuthRole(row);
          break;
        default:
          break;
      }
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      getUser().then(response => {
        this.postOptions = response.posts;
        //this.roleOptions = response.roles;
        this.open = true;
        this.title = "添加用户";
        this.form.password = this.initPassword;
      });
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const userId = row.userId || this.ids;
      getUser(userId).then(response => {
        this.form = response.data;
        this.postOptions = response.posts;
        //this.roleOptions = response.roles;
        this.$set(this.form, "postIds", response.postIds);
        this.$set(this.form, "roleIds", response.roleIds);
        this.open = true;
        this.title = "修改用户";
        this.form.password = "";
      });
    },
    /** 重置密码按钮操作 */
    handleResetPwd(row) {
      this.$prompt('请输入"' + row.userName + '"的新密码', "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        closeOnClickModal: false,
        inputPattern: /^.{5,20}$/,
        inputErrorMessage: "用户密码长度必须介于 5 和 20 之间"
      }).then(({value}) => {
        resetUserPwd(row.userId, value).then(response => {
          this.$modal.msgSuccess("修改成功，新密码是：" + value);
        });
      }).catch(() => {
      });
    },
    /** 分配角色操作 */
    handleAuthRole: function (row) {
      const userId = row.userId;
      this.$router.push("/system/user-auth/role/" + userId);
    },
    /** 提交按钮 */
    submitForm: function () {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.userId != undefined) {
            updateUser(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addUser(this.form).then(response => {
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
      const userIds = row.userId || this.ids;
      this.$modal.confirm('是否确认删除用户编号为"' + userIds + '"的数据项？').then(function () {
        return delUser(userIds);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/user/export', {
        ...this.queryParams
      }, `user_${new Date().getTime()}.xlsx`)
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "用户导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download('system/user/importTemplate', {}, `user_template_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", {dangerouslyUseHTMLString: true});
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    }
  }
};
</script>
