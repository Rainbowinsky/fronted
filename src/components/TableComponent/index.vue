<template>
  <div>
    <slot name="header"></slot>
    <el-table ref="table" v-loading="loading" :data="tableData" :row-class-name="rowClassName"
              @sort-change="handleSortChange"
              :border="columnList.border" @selection-change="handleSelectionChange" style="width: 100%">
      <el-table-column v-for="(item, index) in columnList.simple" :key="index" :prop="item.prop" :label="item.label"
                       :align="item.align || 'center'" :width="item.width || ''" :type="item.type"
                       :sortable="item.sortable" :formatter="item.formatter">
        <template v-if="!!item.slotName" v-slot="scope">
          <slot :name="item.slotName" :scope="scope">{{ scope.row[item.prop] }}</slot>
        </template>
      </el-table-column>

      <el-table-column v-for="(item, index) in columnList.slot" :key="columnList.simple.length + index"
                       :prop="item.prop"
                       :label="item.label" :align="item.align || 'center'" :width="item.width || ''"
                       :sortable="item.sortable" :fixed="item.prop === 'action'?'right' : false">
        <template v-slot="scope">
          <slot :name="item.prop" :scope="scope">{{ scope.row[item.prop] }}</slot>
        </template>
      </el-table-column>
    </el-table>

  </div>
</template>

<script>
export default {
  props: ["columnList", "tableData", "rowClassName", "loading", "sortChange"],
  methods: {
    // 取消多选
    cancelSelection() {
      this.$refs.table.clearSelection();
    },
    // 多选框
    handleSelectionChange(val) {
      this.$emit("handleSelectionChange", val);
    },
    handleSortChange({column, prop, order}) {
      this.$emit("sortChange", {column, prop, order});
    }
  }
}

</script>

