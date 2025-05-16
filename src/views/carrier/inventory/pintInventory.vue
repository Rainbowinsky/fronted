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
        <div style="height: 20px;">
          <span style="float: left;">盘点编号：{{ form.inventoryNumber }}</span>
          <span style="float: right;">打印日期：{{ form.currDate }}</span>
        </div>
        <div class="title-box">
          <div class="title">载体盘点任务结果打印单</div>
          <div>任务目标：{{ form.title }}</div>
        </div>
        <ul class="head-info">
          <li>区域：</li>
          <li>{{ form.locationName }}</li>
          <li>负责人：</li>
          <li>{{ form.responsiblePerson }}</li>
          <li>开始时间：</li>
          <li>{{ form.planStartDate }}</li>
          <li>盘点人：</li>
          <li>{{  form.inventoryStaff }}</li>
          <li>结束时间：</li>
          <li>{{ form.planEndDate }}</li>
          <li>审核人：</li>
          <li>{{ form.createBy }}</li>
          <li class="last-li">备注：{{ form.remark }}</li>
        </ul>
        <div>盘点统计：</div>
        <ul class="statisstic">
          <li>盘点总数：</li>
          <li>{{ form.pdTotal }}</li>
          <li>盘盈数：</li>
          <li>{{ form.pyNum }}</li>
          <li>载体损坏数：</li>
          <li>{{ form.ztshNum }}</li>
          <li>标签损坏数：</li>
          <li>{{ form.bqshNum }}</li>
          <li>载体缺失数：</li>
          <li>{{ form.ztqsNum }}</li>
          <li>未盘点数：</li>
          <li>{{ form.wpNum }}</li>
          <li>已盘点数：</li>
          <li>{{ form.ypNum }}</li>
        </ul>
      <div>异常详情：</div>
      <table class="table" border="1" border-collapse collapse cellspacing="0" cellpadding="0">
        <tr>
          <th>载体名称</th>
          <th>载体编码</th>
          <th>类型</th>
          <th>密级</th>
          <th>责任人</th>
          <th>状态</th>
          <th>盘点状态</th>
          <th>异常说明</th>
        </tr>
        <tr v-for="(item,idx) in form.inventoryDetailList" :key="idx">
          <td>{{ item.carrierName }}</td>
          <td>{{ item.carrierNumber }}</td>
          <td>{{ item.typeName }}</td>
          <td>{{ item.securityLevelName }}</td>
          <td>{{ item.responsiblePerson }}</td>
          <td>{{ item.carrierStatusName }}</td>
          <td>{{ item.statusName }}</td>
          <td>{{ item.directions }}</td>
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
        inventoryDetailList:[]
      },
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
      &:nth-child(9),
      &:nth-child(13){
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
