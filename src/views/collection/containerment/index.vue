<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="收缴箱登记" name="1">
        <transition name="tab-fade">
          <div v-if="activeName === '1'" :key="'tab1'">
            <container ref="container"></container>
          </div>
        </transition>
      </el-tab-pane>
      <el-tab-pane label="收缴袋登记" name="2">
        <transition name="tab-fade">
          <div v-if="activeName === '2'" :key="'tab2'">
            <bagMange ref="bagMange"></bagMange>
          </div>
        </transition>
      </el-tab-pane>
    </el-tabs>

  </div>
</template>

<script>
import container from "../container/index.vue"
import bagMange from "../bagMange/index.vue"
export default {
  name: "Containerment",
  data() {
    return {
      activeName: '1',
    };
  },
  components: {
    container,
    bagMange,
  },
  methods: {
    handleClick(tab, event) {
      if (tab.name == '1') {
        this.$refs.container.getList()
      } else {
        this.$refs.bagMange.getList()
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