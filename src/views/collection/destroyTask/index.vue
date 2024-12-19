<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="送销任务" name="1">
        <deliveryTask ref="deliveryTask"></deliveryTask>
      </el-tab-pane>
      <el-tab-pane label="收缴袋登记" name="2">
        <abnormal ref="abnormal"></abnormal>
      </el-tab-pane>
    </el-tabs>
    
  </div>
</template>

<script>
import deliveryTask from "../deliveryTask/index.vue"
import abnormal from "../abnormal/index.vue"
export default {
  name: "Containerment",
  data() {
    return {
      activeName:'1',
    };
  },
  components: {
    deliveryTask,
    abnormal,
  },
  methods: {
    handleClick(tab, event) {
      if (tab.name == '1') {
        this.$refs.deliveryTask.getLists()
      } else {
        this.$refs.abnormal.getList()
      }
    },
  }
};
</script>
<style lang="scss" scoped>
  ::v-deep .el-tabs__content{
    overflow: visible;
  }

</style>