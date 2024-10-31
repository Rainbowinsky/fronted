<template>
  <div class="app-container home">
  </div>
</template>

<script>
export default {
  name: "Index",
  data() {
    return {
      // 版本号
      version: "3.8.8"
    };
  },
  methods: {
    goTarget(href) {
      window.open(href, "_blank");
    }
  }
};
</script>

<style scoped lang="scss">
.home {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 90px);
  font-size: 38px;
  font-weight: bold;
  // height: 100vh;
  background-image: url("../assets/images/index.jpg");
  background-size: cover; /* 使背景图像覆盖整个元素，同时保持图像的长宽比例 */
  background-position: center; /* 将背景图像居中显示 */
  background-repeat: no-repeat; /* 背景图像不重复 */
}

</style>

