<template>
  <div class="app-container content-box">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="68px">
      <el-form-item label="标签尺寸" prop="specification">
        <el-select v-model="queryParams.specification" clearable placeholder="请选择标签尺寸">
          <el-option
          v-for="item in specifications"
          :key="item.dictValue"
          :label="item.dictLabel"
          :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="字段" prop="fieldsDetail">
        <el-select v-model="queryParams.fieldsDetailList" multiple  clearable placeholder="请选择字段">
          <el-option v-for="item in templateFields" :key="item.dictLabel" :label="item.dictLabel" :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="card-content-box">
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="handleAddTemplate"
          >新增模板</el-button>
        </el-col>
      </el-row>
      <div class="card-box">
        <div class="card-item" v-for="(item,index) in cardList" :key="item.id">
          <el-card class="box-card">
            <div class="card-content">
              <div class="img-box">
                <img :src="item.imageData" alt="">
              </div>
              <div class="text-content">
                <div>模板名称：<span>{{ item.title }}</span></div>
                <div>标签尺寸：<span>{{ specifications.find(e =>e.dictValue === item.specification).dictLabel }}</span></div>
                <div>展示字段: <span>{{ item.fieldsDetail }}</span> </div>
                <div>创建人：<span>{{item.createBy}}</span></div>
                <div>创建时间：<span>{{ item.createTime }}</span></div>
                <div>描述：<span>{{ item.description }}</span></div>
              </div>
              <div class="hover-btn">
                <el-button type="primary" size="mini" @click="handleUseTemplate(item)">立即使用</el-button>
                <!-- <el-button type="danger" size="mini">查看详情</el-button> -->
              </div>
            </div>
          </el-card>
        </div>
      </div>
      <pagination
        class=""
        v-show="cardTotal>0"
        :total="cardTotal"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getTemplateList"
        />
    </div>

    <el-dialog title="新增模板" :visible.sync="uploadVisible" width="width" :before-close="uploadBeforeClose">
      <div>
        <el-upload
          ref="upload"
          :limit="10"
          accept=".lsf"
          multiple
          :headers="upload.headers"
          :action="upload.url"
          :on-success="handleFileSuccess"
          :on-error="handleOnError"
          :auto-upload="true"
          :show-file-list="false"
          >
          <!-- :before-remove="beforeRemove" -->
          <el-button size="small" type="primary">上传模板</el-button>
          <div class="el-upload__tip" slot="tip">
            <span>只能上传.lsf文件</span>
          </div>
        </el-upload>
        <el-table class="down" :data="tableList" border style="width: 100%; margin-top: 20px;">
          <el-table-column prop="name" label="文件名称"></el-table-column>
          <el-table-column width="150px" label="操作">
              <template slot-scope="scope">
                <el-button size="small" type="text" @click="handleSetFieId(scope.row)">设置字段</el-button>
                <el-button size="small" type="text" @click="handleRemove(scope.row,scope.$index)">删除</el-button>
              </template>
          </el-table-column>
        </el-table>
      </div>
      <div slot="footer">
        <el-button @click="uploadBeforeClose">取 消</el-button>
        <el-button type="primary" :loading="uploadLoading" @click="handleSubmit">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="模板字段" :visible.sync="dialogFie" width="width" :before-close="dialogFieBeforeClose">
      <el-form ref="form" class="class_form" :model="form" label-width="80px" :rules="rules">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题"></el-input>
        </el-form-item>
        <el-form-item label="标签尺寸" prop="specification">
          <el-select v-model="form.specification" placeholder="请选择尺寸">
            <el-option
            v-for="item in specifications"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="标签字段" prop="fieldsDetails">
          <el-checkbox-group v-model="form.fieldsDetails">
            <el-checkbox
              v-for="city in templateFields"
              :label="city.dictValue"
              :key="city.dictValue">
              {{city.dictLabel}}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="描述">
          <el-input type="textarea" :rows="2" v-model="form.description" placeholder="请输入描述"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogFie = false">取 消</el-button>
        <el-button type="primary" @click="handleSaveFieId">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="模板" :visible.sync="open" width="65%" :before-close="cancel" append-to-body>
      <div class="fr">
        <el-button size="mini" type="primary" @click="batchPrint">批量打印</el-button>
      </div>
      <el-table v-loading="loading" :data="carrier.list"  @selection-change="handleSelectionChange">
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
        <el-table-column label="载体编号" align="center" prop="number" />
        <el-table-column label="载体名称" align="center" prop="name" />
        <el-table-column label="责任人" align="center" prop="responsiblePerson" />
        <el-table-column label="载体类型" align="center" prop="typeName" />
        <el-table-column label="密级" align="center" prop="securityLevelName" />
        <el-table-column label="状态" align="center" prop="statusName" />
        <el-table-column label="操作" align="center" >
          <template slot-scope="{row}">
            <el-button type="text" size="mini" @click="printLabel(row)">打印</el-button>
            <el-button type="text" size="mini" @click="previewLabel(row)">预览</el-button>
          </template>
        </el-table-column>

        <!-- <el-table-column label="状态" align="center" prop="state">
        <template slot-scope="{row}">
          <div style="color: #07c854;" v-if="carrierStatusOption.length">
            {{ carrierStatusOption.find(e=>e.dictValue==row.state).dictLabel }}
          </div>
        </template>
        </el-table-column> -->
      </el-table>
      <pagination
      v-show="carrier.total>0"
      :total="carrier.total"
      :page.sync="carrier.pageNum"
      :limit.sync="carrier.pageSize"
      @pagination="getCarrierLabelList"
      />
    </el-dialog>

    <el-dialog title="预览" :visible.sync="previewVisible"  :before-close="previewCancel" append-to-body>
      <div style="width: 100%;display: flex;justify-content: center">
        <img :src="previewImg" alt="">
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { getToken } from "@/utils/auth";
import { listData } from "@/api/system/dict/data";
import { getTemplateList, postTemplate, postCommonUploads, getCarrierLabelList, postLabelJson, postLabelUpdate } from "@/api/system/label"
export default {
  name: 'EquipmentLabel',
  data() {
    return {
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        specification: '',
        fieldsDetailList:[],
        fieldsDetail:''
      },
      cardList: [],
      cardTotal:0,
      uploadLoading:false,
      uploadVisible: false,
      dialogFie: false,
      loading:false,
      open: false,
      previewVisible:false,
      carrier: {
        list: [],
        pageNum: 1,
        pageSize: 10,
        total: 0,
      },
      tableList: [],
      fileRow:{},
      form: {
        fieldsDetails: [],
        specification: '',
        title: '',
        description:'',
      },
      wsocket: null,
      previewImg:null,
      rules: {
        title: [
          { required: true, message: "标题不能为空", trigger: "blur" }
        ],
        fieldsDetails: [
          { required: true, message: "标签字段不能为空", trigger: "change" }
        ],
        specification: [
          { required: true, message: "标签尺寸不能为空", trigger: "change" }
        ],
      },
      specifications: [],
      templateFields: [],
      tempInfo: {},
      batchJsonstr:null,
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        fileList:[],
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken(), },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/common/upload"
      },
      ws:null,
      selectList: [],
    }
  },
  async created() {
    this.specifications = await this.getlistData('label_specification')
    this.templateFields = await this.getlistData('label_template_fields')
    this.getTemplateList()
    this.connectprinter()
  },
  methods: {
    async getlistData(dictType) {
      let res = await listData({ dictType })
      return res.rows
    },
    handleAddTemplate() {
      this.uploadVisible = true
      this.connectprinter()
    },
    handleUseTemplate(item) {

      this.open = true
      this.tempInfo = item
      this.getCarrierLabelList()
    },
    async getCarrierLabelList() {
      let res = await getCarrierLabelList({ pageNum: this.carrier.pageNum, pageSize: this.carrier.pageSize })
      if (res.code == 200) {
        this.carrier.list = res.rows
        this.carrier.total = res.total
      }
    },
    async getTemplateList() {
       await getTemplateList(this.queryParams).then(res => {
        if (res.code == 200) {
        this.uploadVisible = false
        this.cardList = res.rows
        this.cardList.forEach(e => {
          let details = e.fieldsDetail.split(',');
          let fieldDetaiLists = ''
          details.forEach((item,i) => {
            this.templateFields.forEach(e => {
              if(item === e.dictValue) {
                if(i === details.length - 1) {
                  fieldDetaiLists += e.dictLabel ;
                } else {
                  fieldDetaiLists += e.dictLabel + ',';
                }
              }
            })
          })
          e.fieldsDetail = fieldDetaiLists
          }
        )
        this.cardTotal = res.total
       }
      })

    },
    async postTemplate() {
      let res = await postTemplate(this.tableList)
      if (res.code == 200) {
        this.uploadLoading = false
        this.getTemplateList()
      }
    },
    handleQuery() {
      this.queryParams.fieldsDetail=this.queryParams.fieldsDetailList.join(',')
      console.log(this.queryParams);
      this.getTemplateList()
    },
    resetQuery() {
      this.queryParams.pageNum = 1
      this.resetForm("queryForm");
      this.handleQuery();
      this.queryParams.fieldsDetailList = [];
      this.queryParams.fieldsDetail = [];
    },
    uploadBeforeClose() {
      this.uploadVisible = false
      this.loadLoading = false
      // this.tableList = []
    },

    handleSubmit() {
      if(!this.tableList.length) return this.$message.error('请上传模板文件')
        // this.previewlabel(item.name)
      this.handleWebSocketData(0,'upload')
      setTimeout(()=>{
        this.uploadLoading = false;
      },4000)
    },
    previewCancel() {
      this.previewImg = null
      this.previewVisible = false
    },
    cancel() {
      this.open = false
    },
    handleSaveFieId() {
      console.log(this.form.fieldsDetails)
      this.$refs.form.validate(async valid => {
        if (valid) {
          this.tableList.forEach(item => {
            if (item.uid == this.fileRow.uid) {
              item.fieldsDetail=this.form.fieldsDetails.join(',')
              item.fieldsNum= this.form.fieldsDetails.length
              item.title=this.form.title
              item.description = this.form.description
              item.specification = this.form.specification
            }
          })
          this.resetForm("form");
          this.dialogFie = false
          this.form.description = ''
        }
      })
    },
    dialogFieBeforeClose() {
      this.dialogFie = false
    },
    handleOnError(err, file, fileList) {
    },
    handleFileSuccess(res, file, fileList) {
      if (res.code == 200) {
        this.tableList.push({
          uid: file.uid,
          name: file.name,
          filePath:file.response.url,
          ...file.response
        })
      }
      console.log(this.tableList,'tableList')
    },
    handleSetFieId(row) {

      this.fileRow = row
      let details = []
      if (row.fieldsDetail) {
        details = row.fieldsDetail.split(',')
      }
      if (!row.fieldsDetails) {
        row.fieldsDetails = details
      } else {
        row.fieldsDetails = row.fieldsDetails ? row.fieldsDetails : []
      }

      this.form = {...row}
      this.dialogFie = true
      // this.$refs.form.resetFields()

    },
    // 删除
    handleRemove(row, idx) {
      console.log(row,'row')
      this.$confirm(`确定删除 ${row.name}？`).then(() => {
        this.tableList.splice(idx, 1)
      })
    },
    async previewLabel(row) {
      let data = {
        carrierIds: [row.id],
        labelId:this.tempInfo.id,
      }
      this.postLabelJson(data,'preview')
    },
    async postLabelJson(data,type) {
      let res = await postLabelJson(data)
      if (res.code == 200) {
        this.batchJsonstr = JSON.stringify(res.data)
        if (type == 'pint') {
          this.postLabelUpdate()
          this.printstart()
        } else {
          let newjsonstring = this.batchJsonstr.replace('"Operate":"print"', '"Operate":"preview"');
          this.wsocket.send(newjsonstring);
          this.onMessage(null, 'preview')
        }
      }
    },

    printLabel(row,) {
      console.log(row, '打印')
      let data = {
        carrierIds: [row.id],
        labelId:this.tempInfo.id,
      }
      this.postLabelJson(data,'pint')
    },
    // 批量
    batchPrint() {
      if (this.selectList.length < 1) {
        this.$message.error('请选择待打印标签');
      }
      let data = {
        carrierIds: this.selectList.map(item => item.id),
        labelId:this.tempInfo.id,
      };
      this.postLabelJson(data,'pint')
    },
    // 保存模板
    async postLabelUpdate() {
      let data = JSON.parse(this.batchJsonstr)
      console.log(data, 'data')
      let list = []
      data.labels.forEach((item,index) => {
        list.push({
          ...data,
          labels:{...item}
        })
      })
      let params = list.map(item => {
        return {
          labelId: this.tempInfo.id,
          carrierId: this.carrier.list.find(e=> e.number == item.labels.lsfFileVarList[1].lsfFileVar.varvalue).id,
          imageData: this.tempInfo.imageData,
          imageJson:JSON.stringify(item),
        }
      })
      let res = await postLabelUpdate(params)
      if (res.code == 200) {
      }
    },
    connection() { //连接打印服务
      let wsserver = "ws://127.0.0.1:1808/"
      if ('WebSocket' in window) {
        this.wsocket = new WebSocket(wsserver);
      } else if ('MozWebSocket' in window) {
        this.wsocket = new MozWebSocket(wsserver);
      } else {
        alert('不支持当前浏览器！');
      }

      //注册各类回调
      this.wsocket.onopen = function () {
        console.log('连接打印服务成功！')
      }

      this.wsocket.onclose = function () {
        console.log('与打印服务断开连接！')
      }

      this.wsocket.onerror = function () {//出错的提示
        this.$message.error('数据传输错误，请检查打印服务是否已经运行！')
      }


    },
    connectprinter() {//连接打印机
      if (this.wsocket != null) {//如果已经有连接，则断开后重新连接
        this.wsocket.close();
        this.wsocket = null;
      }

      this.connection();//连接打印服务

      //设置0.5秒后查询连接的打印机。connection后不能即刻查询，此时wsocket的状态是正在连接
      setTimeout( ()=> {
        this.wsocket.send("ZM_GetPrinterNameAndSN");//查询当前连接的打印机
      }, 1000);
    },

    printstart() { //开始打印
      if (this.wsocket == null) {
        console.log("请先连接打印服务！");
        return;
      }
      this.wsocket.send('ZM_GetPrinterStatus_USB|500');//查询USB打印机状态，状态正常才打印。调用此函数后将进入wsocket.onmessage处理打印
    },

    //打印标签，即将JSON字符串发给打印服务处理
    printlabel() {
      let newjsonstring = this.batchJsonstr.replace('"Operate":"preview"','"Operate":"print"');
      this.wsocket.send(newjsonstring);//打印
      // 调接口保存
      this.postLabelUpdate()
    },

    //预览标签，即将JSON字符串发给打印服务处理，将print替换为preview
    previewlabel(filePath) {
      let jsonTemp = {
        "Printer":
        {
          "printerinterface":"RFID_USB",
          "printerdpi":"300",
          "printSpeed":"4",
          "printDarkness":"12"
        },
        "Operate":"print",
        lsfFilePath: filePath,
      }
      let jsonstr = JSON.stringify(jsonTemp);
      let newjsonstring = jsonstr.replace('"Operate":"print"', '"Operate":"preview"');
      this.uploadLoading = true;
      console.log(newjsonstring);
      this.wsocket.send(newjsonstring);//发送JSON字符串给打印服务
    },
    handleWebSocketData(index = 0,type) {
      if (index >= this.tableList.length) {
        console.log('All items have been processed.');
        return;
      }
      const item = this.tableList[index];
      console.log(item);
      this.onMessage(index, type)
      this.previewlabel(item.filePath,type);
    },
    onMessage(index, type) {

      this.wsocket.onmessage = (receiveMsg) =>{//接收服务端数据返回
        let receivecontent = receiveMsg.data;
        console.log(receivecontent);
        if (receivecontent.indexOf("PrinterStatus_USB:") == 0) { //打印机状态码
          let printerstatus = parseInt(receivecontent.replace("PrinterStatus_USB:", ""));
          if (printerstatus != 0) { //0是打印机状态正常
            let statusmsg = "";
            if (printerstatus == 88)
              statusmsg = "打印机已经暂停，请按[暂停]按键，再重新打印!";
            else if (printerstatus == 82)
              statusmsg = "打印机碳带错误，请重新安装碳带后按[取消]按键，再重新打印!";
            else if (printerstatus == 83)
              statusmsg = "打印机标签错误，请重新安装标签后按[取消]按键，再重新打印!";
            else if (printerstatus == 90)
              statusmsg = "RFID标签读写错误，请按[取消]按键，再重新打印!";
            else if (printerstatus == 91 || printerstatus == 92)
              statusmsg = "RFID标签校准错误，请按[取消]按键，再重新打印!";
            else if (printerstatus == -1007)
              statusmsg = "打印机端口异常，请检查打印机是否正常连接且已开机。";
            else {

              this.$message.error("打印机状态异常，错误代码：" + printerstatus);
              return;
            }
            this.$message.error("打印机状态异常：" + statusmsg);
            return;
          }
          else//打印机状态正常
          {
            this.printlabel();//打印标签
          }
        }
        else if (receivecontent.indexOf("ZM_PrintLabel_Preview:") == 0) { //返回的标签预览图片数据
          let imagebase64string = receivecontent.replace("ZM_PrintLabel_Preview:", "");
          if (imagebase64string.length > 0) {
            console.log(imagebase64string,'imagebase64string')
            //图片Base64字符串数据
            if (type == 'upload') {
              this.tableList[index].imageData = imagebase64string
              if (index+1 >= this.tableList.length) {
                this.postTemplate()
                return;
              }
              this.handleWebSocketData(index + 1)
            }
            if(type == 'preview'){
              this.previewImg = imagebase64string
              this.previewVisible = true
              console.log(this.previewVisible,'this.previewVisible')
            }
          }
        }
      }
    },
    handleSelectionChange(row) {
      this.selectList = row;
    },
}
}
</script>
<style lang="scss" scoped>
.content-box{
  display: flex;
  flex-direction: column;
  height: calc(100vh - 84px);
  .card-content-box{
    display: flex;
    flex-direction: column;
    flex: 1;
  }
}
.card-box{
  display: flex;
  flex-wrap: wrap;
  flex: 1;
  // justify-content: space-around;
  .card-item{
    // width: 280px;
    width: 18%;
    height: 280px;
    margin: 10px;
    ::v-deep .box-card{
      width: 100%;
      height: 100%;
      .el-card__body{
        width: 100%;
        height: 100%;
        padding: 12px !important;
      }
    }
    .card-content{
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      // justify-content: space-between;
      align-items: start;
      .img-box{
        width: 100%;
        // height: 100px;
        img{
          max-width: 100%;
          height: auto;
          object-fit: contain;
        }
      }
      .text-content{
        width: 100%;
      }
      .text-content > div{
        padding-top: 5px;
      }

      .hover-btn{
        position: absolute;
        left: 0;
        bottom: 0;
        width: 100%;
        height: 40px;
        display: flex;
        justify-content: center;
        align-items: end;
        background-color: #ffffff;
        opacity: 0;
        box-shadow: 0px -9px 8px #f1f1f1;
        &:hover{
          opacity: 1;
        }
      }
    }
  }

}

::v-deep .el-upload-list__item .upload_item {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

</style>
