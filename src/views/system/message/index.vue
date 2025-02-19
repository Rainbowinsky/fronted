<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="标题" prop="noticeTitle">
        <el-input
          v-model="queryParams.noticeTitle"
          placeholder="请输入标题"
          clearable
        />
      </el-form-item>
      <el-form-item label="类型" prop="noticeType">
        <el-select v-model="queryParams.noticeType" placeholder="请选择类型">
            <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="messageList">
      <el-table-column label="标题" align="center" prop="noticeTitle" />
      <el-table-column label="类型" align="center" prop="noticeType">
        <template slot-scope="{row}">
          <div>{{ row.noticeType == '1' ? '通知' : '公告'}}</div>
        </template>
      </el-table-column>
      <el-table-column label="内容" align="center" prop="noticeContent" />
      <!-- <el-table-column label="业务类型" align="center" prop="bizType" /> -->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleUpdate(scope.row)"
            v-if="scope.row.status == 0"
          >未读</el-button>
          <el-button v-else size="mini" type="text">已读</el-button>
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
import { getPersonalList, putNotice, getPersonalNotices } from "@/api/system/user";

export default {
  name: "Message",
  data() {
    return {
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
      // 容器表格数据
      messageList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        noticeTitle:'',
      },
      options: [
        { label: '通知', value: '1' },
        { label: '公告', value: '2' }
      ],
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询容器列表 */
    getList() {
      this.loading = true;
      getPersonalNotices(this.queryParams).then(response => {
        this.messageList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    async handleUpdate(row) {
      let res = await putNotice({ ...row, status: 1 });
      if (res.code == 200) {
        this.$message.success("操作成功");
        this.getList();
      }
    },
    // 表单重置
    reset() {
      this.form = {
        name: null,
        sn: null,
        type: null,
        capacity: null,
        location: null,
        locationId: null,
        status: null,
        dept: null,
        person: null,
        createBy: null,
        createTime: null,
        updateTime: null,
        updateBy: null,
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
  }
};
</script>
