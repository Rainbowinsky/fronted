<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="送销任务" name="1">
        <transition name="tab-fade">
          <div v-if="activeName === '1'" :key="'tab1'">
        <deliveryTask ref="deliveryTask"></deliveryTask>
        </div>
        </transition>
      </el-tab-pane>
      <el-tab-pane label="异常任务" name="2">
        <transition name="tab-fade">
          <div v-if="activeName === '2'" :key="'tab2'">
        <abnormal ref="abnormal"></abnormal>
        </div>
        </transition>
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
      activeName: '1',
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
::v-deep .el-tabs__content {
  overflow: visible;
}

::v-deep .tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 1.3s;
}

::v-deep .tab-fade-enter,
.tab-fade-leave-to {
  opacity: 0;
}
</style>