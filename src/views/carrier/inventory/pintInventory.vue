<template>
  <div>
    <el-dialog title="" :visible.sync="dialogVisible" width="900px" :before-close="dialogBeforeClose">
      <el-button
        class="print-btn"
        size="mini"
        type="primary"
        v-print="printObj"
      >打印</el-button>
      <div class="content" id="printForm">
        <div class="head">
          <span>盘点编号：</span>
          <span>打印日期：{{ form.currDate }}</span>
        </div>
        <div class="title-box">
          <div class="title">载体盘点任务结果打印单</div>
          <div>任务目标：{{ form.title }}</div>
        </div>
        <ul class="head-info">
          <li>区域：</li>
          <li>A区域</li>
          <li>负责人：</li>
          <li>张三</li>
          <li>开始时间：</li>
          <li>{{ form.planStartDate }}</li>
          <li>盘点人：</li>
          <li>{{  form.inventoryStaff }}</li>
          <li>结束时间：</li>
          <li>{{ form.planEndDate }}</li>
          <li>审核人：</li>
          <li></li>
          <li class="last-li">备注：{{ form.remark }}</li>
        </ul>
        <div>盘点统计：</div>
        <ul class="statisstic">
          <li>登记总数：</li>
          <li>100</li>
          <li>盘点总数：</li>
          <li>77</li>
          <li>在位数：</li>
          <li>88</li>
          <li>离岗数：</li>
          <li>22</li>
          <li>异常数：</li>
          <li>5</li>
        </ul>
      <div>异常详情：</div>
      <table class="table" border="1" border-collapse collapse cellspacing="0" cellpadding="0">
        <tr>
          <th>载体名称</th>
          <th>户籍编码</th>
          <th>类型</th>
          <th>密级</th>
          <th>责任人</th>
          <th>状态</th>
          <th>盘点状态</th>
          <th>异常说明</th>
        </tr>
        <tr v-for="(item,idx) in list" :key="idx">
          <td>{{ item.name }}</td>
          <td>{{ item.value }}</td>
          <td>{{ item.type }}</td>
          <td>{{ item.secret }}</td>
          <td>{{ item.person }}</td>
          <td>{{ item.status }}</td>
          <td>{{ item.checkStatus }}</td>
          <td>{{ item.remark }}</td>
        </tr>
      </table>
    </div>
      <!-- <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
      </div> -->
    </el-dialog>
  </div>
</template>
<script>
export default {
  data () {
    return {
      dialogVisible: false,
      printObj: {
        id: 'printForm',
        popTitle: '',
      },
      form: {
        currDate:''
      },
      list: [
        {name:'载体名称',value:'户籍编码',type:'类型',secret:'密级',person:'责任人',status:'状态',checkStatus:'盘点状态',remark:'异常说明'},
        { name: '载体名称1', value: '户籍编码1', type: '类型1', secret: '密级1', person: '责任人1', status: '状态1', checkStatus: '盘点状态1', remark: '异常说明1' },
        { name: '载体名称2', value: '户籍编码2', type: '类型2', secret: '密级2', person: '责任人2', status: '状态2', checkStatus: '盘点状态2', remark: '异常说明2' },
        { name: '载体名称3', value: '户籍编码3', type: '类型3', secret: '密级3', person: '责任人3', status: '状态3', checkStatus: '盘点状态3', remark: '异常说明3' },
        { name: '载体名称4', value: '户籍编码4', type: '类型4', secret: '密级4', person: '责任人4', status: '状态4', checkStatus: '盘点状态4', remark: '异常说明4' },
        { name: '载体名称5', value: '户籍编码5', type: '类型5', secret: '密级5', person: '责任人5', status: '状态5', checkStatus: '盘点状态5', remark: '异常说明5' },
        { name: '载体名称6', value: '户籍编码6', type: '类型6', secret: '密级6', person: '责任人6', status: '状态6', checkStatus: '盘点状态6', remark: '异常说明6' },
        { name: '载体名称7', value: '户籍编码7', type: '类型7', secret: '密级7', person: '责任人7', status: '状态7', checkStatus: '盘点状态7', remark: '异常说明7' },
        { name: '载体名称8', value: '户籍编码8', type: '类型8', secret: '密级8', person: '责任人8', status: '状态8', checkStatus: '盘点状态8', remark: '异常说明8' },
        { name: '载体名称9', value: '户籍编码9', type: '类型9', secret: '密级9', person: '责任人9', status: '状态9', checkStatus: '盘点状态9', remark: '异常说明9' },
        { name: '载体名称10', value: '户籍编码10', type: '类型10', secret: '密级10', person: '责任人10', status: '状态10', checkStatus: '盘点状态10', remark: '异常说明10' },
        { name: '载体名称11', value: '户籍编码11', type: '类型11', secret: '密级11', person: '责任人11', status: '状态11', checkStatus: '盘点状态11', remark: '异常说明11' },
        { name: '载体名称12', value: '户籍编码12', type: '类型12', secret: '密级12', person: '责任人12', status: '状态12', checkStatus: '盘点状态12', remark: '异常说明12' },
        { name: '载体名称13', value: '户籍编码13', type: '类型13', secret: '密级13', person: '责任人13', status: '状态13', checkStatus: '盘点状态13', remark: '异常说明13' },

      ],
    }
  },
  methods: {
    dialogOpen(form) {
      this.form = form
      this.form.currDate = this.getDate()
      this.dialogVisible = true
    },
    dialogBeforeClose() {
      this.dialogVisible = false
    },
    handlePint() {
      
    },
    getDate() {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0'); // 月份从0开始计数，所以需要+1
      const day = String(today.getDate()).padStart(2, '0');
      const formattedDate = `${year}/${month}/${day}`;
      return formattedDate
    },
  }
}
</script>
<style lang="scss" scoped>
.content{
  width: 100%;
  font-size: 14px;
  .print-btn{

  }
  .head{
    display: flex;
    justify-content: space-between;
  }
  .title-box{
    text-align: center;
    .title{
      font-size: 18px;
      font-weight: 700;
    }
    
  }
  .head-info{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    // grid-template-rows:50px 50px 50px;
    grid-template-rows: 28px;
    li{
      height: 28px;
      text-align: center;
      line-height: 28px;
      border: 1px solid #000;
      &:last-child{
        grid-column: 1/-1;
      }
    }
  }
  .head-info{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    // grid-template-rows:50px 50px 50px;
    grid-template-rows: 28px;
    li{
      height: 28px;
      text-align: center;
      line-height: 28px;
      border: 1px solid #000;
      &:last-child{
        grid-column: 1/-1;
      }
      &:nth-child(-n+8){
        border-bottom: none;
      }
      &:nth-child(2n){
        border-left: none;
      }
      &:nth-child(2n-1){
        text-align: left;
        padding-left: 7px;
      }
      &:nth-child(3),
      &:nth-child(7),
      &:nth-child(11){
        border-left: none;
      }
    }
    .last-li{
      text-align: left;
      border-top: none;
      // border-right: 1px solid #000;
    }
  }
  .statisstic{
    list-style-type: none;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    li{
      height: 28px;
      text-align: center;
      line-height: 28px;
      border: 1px solid #000;
      &:nth-child(2n-1){
        text-align: left;
        padding-left: 7px;
      }
      &:nth-child(n+5){
        border-top: none;
      }
      &:nth-child(n){
        border-left: none;
      }
      &:nth-child(1),
      &:nth-child(5),
      &:nth-child(9){
        border-left: 1px solid #000;
      }
    }
  }
}
ul{
  list-style-type: none !important;
  padding-left: 0 !important;
}

</style>
<style scoped>
table,
th,
td {
  border: 1px solid;
}
table {
  width: 100%;
  margin: 0 auto;
  overflow-x: auto;
  border-spacing: 0;
}

tbody {
  white-space: nowrap;
}

th,
td {
  padding: 5px 10px;
  border-top-width: 0;
  border-left-width: 0;
  text-align: center;
}

th {
  position: sticky;
  top: 0;
  background: #fff;
  vertical-align: bottom;
}

th:last-child,
td:last-child {
  border-right-width: 0;
}

tr:last-child td {
  border-bottom-width: 0;
}

</style>
