<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="模板名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入模板名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="业务类型" prop="bizCode">
        <el-select
        v-model="queryParams.bizCode"
        clearable
        placeholder="请选择业务类型">
          <el-option
            v-for="item in bizCodeOption"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="启用状态" prop="status">
        <el-select
        v-model="queryParams.status"
        clearable
        placeholder="请选择业务类型">
          <el-option
            v-for="item in stateOption"
            :key="item.value"
            :label="item.label"
            :value="item.value">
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
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['flow:template:add']"
        >新增模板</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['flow:template:edit']"
        >修改模板</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['flow:template:remove']"
        >删除模板</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['flow:template:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="templateList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="模板名称" align="center" prop="name" />
      <el-table-column label="业务类型" align="center" prop="bizName" />
      <el-table-column label="启用状态" align="center" prop="status">
        <template slot-scope="{row}">
          <el-switch
            v-model="row.status"
            @change="changeStatus(row)"
            active-color="#13ce66"
            active-value="1"
            inactive-value="0"
            >
          </el-switch>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row,'edit')"
            v-hasPermi="['flow:template:edit']"
          >编辑</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['flow:template:remove']"
          >删除</el-button>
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

    <!-- 添加或修改流程模板对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="70%" append-to-body @close="cancel">
      <div class="flow-content">
        <div class="left-flow">
          <el-form ref="flowform" class="class_form" :model="form" :rules="flowRules" label-width="110px">
            <el-form-item label="模板名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入模板名称" />
            </el-form-item>
            <el-form-item label="业务类型" prop="bizCode">
              <el-select
              v-model="form.bizCode"
              @change="changeBizCode"
              clearable
              placeholder="请选择业务类型">
                <el-option
                  v-for="item in bizCodeOption"
                  :key="item.dictValue"
                  :label="item.dictLabel"
                  :value="item.dictValue">
                </el-option>
              </el-select>
            </el-form-item>
            <div class="left_title">适用载体范围:
                <el-tooltip effect="dark" content="该审批模板适用于以下勾选的密级或指定载体" placement="top-start">
                  <i class="el-icon-question"></i>
                </el-tooltip>
            </div>
            <el-form-item label="适用密级" prop="secLevels">
              <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox>
                <el-checkbox-group v-model="form.secLevels" @change="handleCheckedCitiesChange">
                    <el-checkbox
                    v-for="item in secrecyLevel"
                    :key="item.dictValue"
                    :label="item.dictValue"
                    >{{ item.dictLabel }}
                  </el-checkbox>
                </el-checkbox-group>
            </el-form-item>
            <el-form-item label="是否选择载体" v-if="form.bizCode && form.bizName!=='登记'">
              <el-radio-group v-model="carriersRadio" @change="changeCarriersRadio">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="适用载体" props="carriersList" v-if="carriersRadio==1">
              <el-select
              v-model="form.carriersList"
              multiple
              filterable
              reserve-keyword
              remote
              :remote-method="remoteMethod"
              placeholder="请输入载体">
                <el-option
                  v-for="item in carriersOption"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="适用人员范围"  prop="scopeList">
              <el-input
                v-model="deptUserName"
                placeholder="请输入部门名称或人员"
                clearable
                size="small"
                prefix-icon="el-icon-search"
                style="margin-bottom: 20px"
              />
              <div class="detp-tree">
                <el-tree
                  ref="tree"
                  :data="depTreeOption"
                  :props="defaultProps"
                  show-checkbox
                  :expand-on-click-node="false"
                  :filter-node-method="filterNode"
                  node-key="id"
                  highlight-current
                  @check="handleCheckChange"
                />
              </div>
            </el-form-item>
          </el-form>
        </div>
        <div class="flowChart">
          <div class="title">审批流程</div>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in processList"
              :key="item.content"
              :icon="item.icon"
              :type="item.type"
              :color="item.color">
                <div class="title_item">{{ item.content}}</div>
                <div class="title_item_user" v-if="index != processList.length-1">审批人<i>*</i></div>
                <div class="approve_item">
                  <div class="left_user">
                    <div class="top_user_node">
                      <div class="approve_user" v-for="(users,idx) in item.userList" :key="users.userId">
                        <div >
                          {{ users.nickName}} 
                          <i class="el-icon-close" @click="handleDeleteUser(item,idx)"></i>
                        </div>
                      </div>
                      <el-button type="primary" size="mini" icon="el-icon-plus" @click="handleSelectUser(index)"></el-button>
                    </div>
                    <div class="bottom_node" v-if="index == processList.length-2">
                      <el-button type="primary" v-if="processList.length<5" icon="el-icon-plus" @click="handleBtnClick('add',index)">添加节点</el-button>
                      <el-button type="danger" v-if="processList.length>2" icon="el-icon-delete" @click="handleBtnClick('del',index)">删除节点</el-button>
                    </div>
                  </div>
                  <div class="right_way" v-if="index != processList.length-1 && item.userList.length>1">
                    <el-radio-group class="radio_group" v-model="item.status">
                      <el-radio 
                        v-for="check in wayList"
                        :key="check.value"
                        :label="check.value"
                        >{{ check.label }}</el-radio>
                    </el-radio-group>
                  </div>
                </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog title="选择人员" :visible.sync="dialogUser" width="400px" :before-close="dialogBeforeClose">
        <div>
          <el-form ref="userform" :model="userForm" :rules="userFormRules" label-width="110px">
            <el-form-item label="审批人" prop="userName">
              <el-select
              filterable
              placeholder="请选择审批人"
              v-model="userForm.userName"
              clearable>
                <el-option 
                v-for="item in seletUser"
                :key="item.userId"
                :label="item.nickName + '('+ item.userName +')'"
                :value="item.userId">
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <div slot="footer">
            <el-button @click="dialogBeforeClose()">取 消</el-button>
            <el-button type="primary" @click="dialogUserSubmit">确 定</el-button>
        </div>
    </el-dialog>
  </div>
</template>

<script>
import { listTemplate, getTemplate, delTemplate, addTemplate, updateTemplate, getCarriers,getDeptTree } from "@/api/flow/template";
import { listData } from "@/api/system/dict/data";
import { listUser } from "@/api/system/user";

const defaultProcess = [{
    content: '一级审批',
    icon: 'el-icon-user',
    status:'',
    userList:[],
  }, {
    content: '抄送人员',
    icon: 'el-icon-position',
    userList:[],
  }
]
const numMap = {
  1: '一',
  2: '二',
  3: '三',
  4: '四',
  5: '五',
  6: '六',
};
export default {
  name: "Template",
  data() {
    let validatePass = (rule, value, callback) => {
			let arr = this.$refs.tree.getCheckedKeys(); // 在此获取选中的树形数据
			if (arr.length == 0 || !arr) {
				callback(new Error("请选择人员范围"));
			} else {
				callback();
			}
		};
    return {
      processList: [],
      wayList:[
        {label:'会签',value:'1'},
        {label:'或签',value:'2'},
        {label:'顺序签',value:'3'},
      ],
      stateOption:[
        {label:'启用',value:'1'},
        {label:'禁用',value:'0'},
      ],
        // el-icon-s-promotion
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
      // 流程模板表格数据
      templateList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        bizCode: null,
        status: null,
        name:'',
      },
      carriersRadio:0,
      // 表单参数
      form: {
        code: '',
        name: '',
        bizCode: '',
        bizName: '',
        secLevels: [],
        defineType: '',
        defineText: '', //定义类型
        status: 1, // 状态 0-禁用 1-启用
        copyTo: '', // 抄送人
        scopeList: [],
        carriersList: [],
      },
      flowRules:{
        name:[
          { required: true, message: '请输入模板名称', trigger: 'blur' }
        ],
        bizCode:[
          { required: true, message: '请选择业务类型', trigger: 'change' }
        ],
        secLevels:[
          { required: true, message: '请选择密级', trigger: 'change' }
        ],
        scopeList:[
          { required: true, validator: validatePass, trigger: 'change' }
        ]
      },
      checkAll: false,
      bizCodeOption:[],
      secrecyLevel: [],
      seletUser:[],
      carriersOption: [],
      depTreeOption: [],
      deptUserName:'',
      defaultProps: {
        children: "children",
        label: "label"
      },
      isIndeterminate:true,
      dialogUser:false,
      recordIdx:null,
      userForm:{
        userName:""
      },
      userFormRules:{
        userName:[
          { required: true, message: '请选择审批人', trigger: 'change' }
        ]
      },
      // 表单校验
      rules: {
      }
    };
  },
  watch: {
    
    // 根据名称筛选部门树
    deptUserName(val) {
      this.$refs.tree.filter(val);
    }
  },
  async created() {
    this.getList();
    this.bizCodeOption = await this.getlistData('biz_code')
  },
  methods: {
    async changeStatus(row){
      let res = await updateTemplate(row)
      if (res.code == 200) {
        this.$modal.msgSuccess(res.msg);
      }
      this.getList()
    },
    /** 查询流程模板列表 */
    getList() {
      this.loading = true;
      listTemplate(this.queryParams).then(response => {
        this.templateList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },

    // 表单重置
    reset() {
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
    handleCheckAllChange(val) {
      this.form.secLevels = val ? this.secrecyLevel.map(item => item.dictValue) : [];
      this.isIndeterminate = false;
    },
    handleCheckedCitiesChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.secrecyLevel.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.secrecyLevel.length;
    },
    changeBizCode(value) {
      this.form.bizName = this.bizCodeOption.find(item => item.dictValue == value).dictLabel
      if(this.form.bizName == '登记'){
        this.carriersRadio = 0
        this.form.carriersList = []
      }
    },
    changeCarriersRadio(value){
      if(value == 0){
        this.form.carriersList = []
      }
    },
    handleCheckedWayChange(e) {
    },
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    async handleSelectUser(idx) {
      this.recordIdx = idx
      let req = await listUser({pageNum:-1,pageSize:9999})
      this.seletUser = req.rows
      this.dialogUser = true
    },
    handleDeleteUser(item, idx) {
      item.userList.splice(idx, 1)
      if(item.userList.length < 2) item.status = ''
    },
    handleBtnClick(type, idx) {
      if (type == 'add') {
        let form = {
          content: `${numMap[idx + 2]}级审批`,
          icon: 'el-icon-user',
          status: '',
          userList: [],
        }
        this.processList.splice(idx + 1, 0, form)
      } else {
        this.processList.splice(idx, 1)
      }

    },
    dialogBeforeClose() {
      this.userForm.userName = ''
      this.resetForm("userform");
      this.dialogUser = false
    },
    dialogUserSubmit() {
      this.$refs['userform'].validate(async valid => {
        if (valid) {
          let info = this.seletUser.find(e => e.userId == this.userForm.userName)
          let row = this.processList[this.recordIdx].userList.find(e => e.userId == info.userId)
          if (row) return this.$modal.msgError('审批人已存在')
          this.processList[this.recordIdx].userList.push(info)
          this.dialogBeforeClose()
        }
      })
    },
    async remoteMethod(query) {
      if (query !== '') { 
        let res = await getCarriers({keyword:query})
        this.carriersOption = res.rows || []
      }
    },
    async getDeptUserTree() {
      let res = await getDeptTree()
      this.depTreeOption = res.data
    },
    // 筛选节点
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    handleCheckChange(data, checked) {
      this.form.scopeList = checked.checkedNodes.filter(e=>e.type == -1).map(e => {
        return {
          userId: e.id,
        }
      })
    },
    /** 新增按钮操作 */
    async handleAdd() {
      this.processList = JSON.parse(JSON.stringify(defaultProcess))
      this.reset();
      this.getDeptUserTree();
      this.secrecyLevel = await this.getlistData('secrecy_level')
      
      this.open = true;
      this.title = "新增审批模板";
    },
    /** 修改按钮操作 */
    async handleUpdate(row,type) {
      this.reset();
      const id = row.id || this.ids
      let req = await listUser({pageNum:-1,pageSize:9999})
      console.log(req)
      await this.getDeptUserTree()
      this.secrecyLevel = await this.getlistData('secrecy_level')
      getTemplate(id).then(response => {
        console.log(response.data.defineText)
        let form = response.data;
        form.secLevels = form.secLevel.split(',')
        let definelist = form.defineText.split('@')
        // let copyToList = list.slice(list.length - 1,list.length)
        // let definelist = list.slice(0,list.length - 1)
        let process = []
        const splitData = definelist.map(item => item.split(':'));
        splitData.forEach((e,index) => {
          let arr = e[0].split(',')
          process.push({
            content:`${numMap[index+1]}级审批`,
            status: e.length > 1 ? e[1] : '',
            icon: 'el-icon-user',
            userList:this.findUserData(arr,req.rows,'userName')
          })
        })
        console.log(process);
        process.push({
          content:'抄送人员',
          icon: 'el-icon-position',
          userList: this.findUserData(form.copyTo.split(','),req.rows,'userName')
        })
        this.processList = process
        form.scopeList = form.scopeList.map(e => {
          return {userId: e.userId}
        })
        delete form.defineText;
        delete form.secLevel;
        this.form = form;
        this.open = true;
        this.title = "修改审批模板";
        this.$nextTick(()=>{
          form.scopeList.forEach(e => {
            this.$refs.tree.setChecked(e.userId,true,false);
          })
        })
      });
    },


    findUserData(data, rows, type) {
      const commonData = rows.filter(item1 => 
        data.some(item2 => item1[type] === item2)
      );
      return commonData
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["flowform"].validate(valid => {
        if (valid) {
          let flowList = this.processList.slice(0, this.processList.length - 1)
          let status = flowList.find(e => e.userList.length > 1 && !e.status)
          if (status) return this.$modal.msgError('请选择签署方式！')
          let flags = flowList.find(e => !e.userList.length)
          if (flags) return this.$modal.msgError('请选择审批人')
          let params = {
            ...this.form,
            secLevel: this.form.secLevels.join(','),
          }
          let flowUser = []
          flowList.forEach((e, idx) => {
            flowUser[idx] = e.userList.map(e=> e.userName).join(',') + `${ e.status? ':'+ e.status : ''}`
          })
          params.carriersList = this.form.carriersList.map(e => {
            return {
              carrierId: e,
            }
          })
          params.copyTo = this.processList[this.processList.length - 1].userList.map(e => e.userName).join(',')
          params.defineText = flowUser.join('@')
          delete params.secLevels
          console.log(params,'params')
          if (this.form.id != null) {
            updateTemplate(params).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addTemplate(params).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.cancel();
              this.getList();
            });
          }
        }
      });
    },
    cancel() {
      this.form ={
        code: '',
        name: '',
        bizCode: '',
        bizName: '',
        secLevels: [],
        defineType: '',
        defineText: '', //定义类型
        status: 1, // 状态 0-禁用 1-启用
        copyTo: '', // 抄送人
        scopeList: [],
        carriersList: [],
      }
      this.carriersRadio = 0
      this.processList = defaultProcess
      this.resetForm("flowform");
      this.checkAll = false;
      this.open = false;
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除流程模板？').then(function() {
        return delTemplate(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('flow/template/export', {
        ...this.queryParams
      }, `template_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
<style lang="scss" scoped>
.flow-content{
  display: flex;
  .left-flow{
    padding-right: 65px;
    margin-right: 22px; 
    border-right: 1px solid #e1e3e8;
    .detp-tree{
      height: 300px;
      overflow: auto;
    }
    .left_title{
      font-size: 18px;
      font-weight: 700;
      padding-bottom: 12px;
    }
    .left_item{
      padding: 7px 0;
      i{
        color: red;
      }
    }
  }
  .flowChart{
    height: 100%;
    .title{
      font-size: 18px;
      font-weight: 700;
      padding-bottom: 12px;
    }
    .title_item{
      font-size: 16px;
      font-weight: 700;
    }
    .title_item_user{
      padding: 7px 0;
      i{
        color: red;
      }
    }
    .approve_item{
      display: flex;
      align-items: center;
      .left_user{
        display: flex;
        flex-direction: column;
        width: 470px;
        .top_user_node{
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          width: 470px;
        }
        .bottom_node{
          margin-top: 7px;
        }
      }
      .approve_user{
        font-size: 16px;
        background-color: #e1e3e8;
        padding: 7px 5px 7px 10px ;
        margin: 5px;
        margin-right: 10px;
        border-radius: 5px;
        text-align: center;
        line-height: 1;
        .el-icon-close{
          cursor: pointer;
          margin-left: 7px;
        }
      }
      .right_way{
        .radio_group{
          display: flex;
          flex-direction: column;
          .el-radio{
            padding: 2px 0;
          }
        }
      }
    }
  }
}
::v-deep .el-timeline-item__tail{
  left: 15px !important;
}
::v-deep .el-timeline-item__node--normal{
  // left: -6px;
  width: 32px;
  height: 32px;
  .el-icon-user{
    font-size: 20px;
  }
}
::v-deep .el-timeline-item__content{
  padding-left: 20px !important;
}
</style>
