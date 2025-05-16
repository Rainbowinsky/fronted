<template>
  <div class="app-container">
    <el-form v-show="isInit" ref="keyInfo" :model="keyInfo" label-width="100px" v-loading="loadingT"
             element-loading-text="拼命加载中">
      <el-row>
        <template v-if="isShowInit">
          <!--<template v-if="true">-->
          <el-col :span="24">
            <el-popover placement="top" trigger="click">
              <el-form ref="formLock" style="margin: 0;" :model="formLock" label-width="80px" inline>
                <el-form-item label="钥匙名称" :rules="[
                  { required: true, message: '请输入钥匙名称', trigger: 'blur' },
                ]">
                  <el-input v-model="formLock.name" size="mini"></el-input>
                </el-form-item>
                <el-form-item label="">
                  <el-button type="primary" size="mini" @click="initKeyAction" style="margin-left: 5px;">确定
                  </el-button>
                </el-form-item>
              </el-form>

              <el-button type="primary" size="mini" slot="reference" v-hasPermi="['system:lock:keyInit']">初始化
              </el-button>
            </el-popover>
            <el-empty description="请插入锁钥匙，并点击初始化按钮，初始化钥匙"></el-empty>
          </el-col>
        </template>


      </el-row>
      <template v-if="!isShowInit && description">
        <el-descriptions title="钥匙信息" border :labelStyle="{ width: '100px' }" :contentStyle="{ width: '200px' }">
          <el-descriptions-item label="钥匙编号">{{ keyInfo.id }}</el-descriptions-item>
          <el-descriptions-item label="钥匙名称">{{ keyInfo.name }}</el-descriptions-item>
          <el-descriptions-item label="钥匙型号">{{ keyInfo.device }}</el-descriptions-item>
          <el-descriptions-item label="钥匙时间">{{ keyInfo.time }}</el-descriptions-item>
          <el-descriptions-item label="钥匙模式">{{ displayModel(keyInfo.mode) }}</el-descriptions-item>
          <el-descriptions-item label="设置模式">{{ displaySetMode(keyInfo.keyModel) }}</el-descriptions-item>
          <el-descriptions-item label="钥匙版本号">{{ keyInfo.ver }}</el-descriptions-item>
          <el-descriptions-item label="黑名单状态">{{
              keyInfo.blacklistflag === 0 ? "正常钥匙" : "黑名单"
            }}
          </el-descriptions-item>
          <el-descriptions-item label="记录条数">{{ keyInfo.recordCount }}</el-descriptions-item>
        </el-descriptions>
        <el-row style="margin-top: 10px;">
          <el-popover placement="top" width="170" trigger="click">
            <div>
              <!--          读取记录-->

              <el-button type="primary" style="margin-left: 10px;" class="popBtn" size="mini" :loading="isLoadDing"
                         @click="setOptModeAction(0)" v-hasPermi="['system:lock:setMasterKey']">设置万能钥匙
              </el-button>
              <el-button type="primary" class="popBtn" size="mini" :loading="isLoadDing" @click="setOptModeAction(1)"
                         v-hasPermi="['system:lock:setCancelKey']">设置消权钥匙
              </el-button>
              <!-- <el-button :disabled="isLoadDing" class="popBtn" type="warning" size="mini" @click="reLoadData(true)">
                读取并清除记录
              </el-button> -->
              <el-button type="warning" class="popBtn" size="mini" @click="setBlankKeyAction"
                         v-hasPermi="['system:lock:setBlankKey']">清除钥匙信息
              </el-button>
              <el-button type="danger" class="popBtn" size="mini" @click="getChangeKeyCenter"
                         v-hasPermi="['system:lock:keyReset']">钥匙重置
              </el-button>

            </div>
            <el-button type="primary" plain slot="reference" size="mini">钥匙功能操作</el-button>
          </el-popover>
          <el-popover placement="top" width="170" trigger="click">
            <div>
              <el-button type="primary" style="margin-left: 10px;" class="popBtn" size="mini"
                         @click="getInitCarrierDestroy" v-hasPermi="['system:lock:initCenter']">中心箱子初始化
              </el-button>
              <el-button size="mini" type="primary" class="popBtn" @click="getEndBoxLockAction">单位箱子初始化
              </el-button>

              <el-button size="mini" type="danger" class="popBtn" @click="getBoxReset"
                         v-hasPermi="['system:lock:boxReset']"> 中心箱子重置
              </el-button>

            </div>
            <el-button type="primary" plain slot="reference" size="mini" style="margin-left: 10px;">中心箱子配置
            </el-button>
          </el-popover>

        </el-row>

      </template>
    </el-form>
    <el-row style="margin-top: 10px;">
      <el-form ref="form" :model="queryParams" label-width="60px" inline>
        <el-form-item label="钥匙">
          <el-select size="mini" v-model="queryParams.keyId" placeholder="请选择钥匙">
            <el-option v-for="(item, index) in options" :key="index" :label="item.name" :value="item.lockId">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker size="mini" value-format="yyyy-MM-dd" v-model="daterange" type="daterange"
                          range-separator="至"
                          start-placeholder="开始日期" end-placeholder="结束日期">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="">
          <el-button style="margin-left: 10px;" type="primary" @click="onSubmit" size="mini">查询</el-button>
          <el-button @click="reset" size="mini">重置</el-button>
        </el-form-item>
      </el-form>
      <el-button v-if="!isShowInit && description" style="margin-left: 10px;" class="popBtn" type="primary" size="mini"
                 @click="reLoadData(false)" v-hasPermi="['system:lock:readLockRecord']">
        读取箱子操作记录
      </el-button>
      <el-button type="primary" class="popBtn" size="mini" @click="endBoxLockAction" v-if="!isShowInit && description"
                 v-hasPermi="['system:lock:uploadKeyRecord']">
        上传钥匙记录
      </el-button>
      <table-comp tableHeight="50vh" :column-list="columnList" :table-data="tableData"/>
      <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                  @pagination="readLockRecordAction"/>
    </el-row>

    <el-dialog :close-on-click-modal="false" title="设置时间段" :visible.sync="isShowBoxLock" width="30%"
               append-to-body>
      <el-form label-width="100px" :model="boxLockForm">
        <el-row>
          <el-col>
            <el-form-item label="开始时间: ">
              <el-date-picker v-model="boxLockForm.from" type="date" placeholder="选择日期" value-format="yyyy-MM-dd"
                              style="width: 100%"/>
            </el-form-item>

            <el-form-item label="结束时间: ">
              <el-date-picker v-model="boxLockForm.to" type="date" placeholder="选择日期" value-format="yyyy-MM-dd"
                              style="width: 100%"/>

            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="endBoxLockAction">确 定</el-button>
        <el-button @click="isShowBoxLock = false">取 消</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script>

import {
  boxReset
} from "@/api/capture";
import {
  getKeys,
  setReadKeyLock,
  initCarrier,
  getKeyInfo,
  getKeyMode,
  initKey,
  readLockRecord,
  setBlankKey,
  setOptMode,
  setReadKey,
  changeKeyCenter,
  initCarrierDestroy
} from "@/api/lock";

function currentTime() {
  const currentDate = new Date();
  const year = currentDate.getFullYear();//获取当前年
  const month = String(currentDate.getMonth() + 1).padStart(2, "0");//获取当前月
  const firstDay = "01";//日
  return `${year}-${month}-${firstDay}`;
}

function getLastDayOfNaturalMonth() {
  // 获取当前日期
  const currentDate = new Date();

  // 获取当前年份
  let year = currentDate.getFullYear();

  // 获取下个月的月份，使用 padStart 在月份小于 10 时在前面补零
  let month = String(currentDate.getMonth() + 2).padStart(2, "0");

  // 如果月份为 '13'，说明当前是12月，需要更新年份并将月份设置为 '01'
  if (month === '13') {
    year = year + 1;
    month = '01';
  }

  // 设置每个月的第一天为 '01'
  let firstDay = "01";

  // 构建下个月的第一天的日期字符串，格式为 'YYYY-MM-DD'
  const firstDayOfNextMonth = `${year}-${month}-${firstDay}`;

  // 计算当前月的最后一天，通过减去一天的毫秒数来得到
  const lastDayOfMonth = new Date(new Date(firstDayOfNextMonth).getTime() - 86400000);

  // 将最后一天的日期转换为 ISO 格式，并提取日期部分
  return lastDayOfMonth.toISOString().split("T")[0];
}

export default {
  name: 'lock',
  data() {
    return {
      description: true,
      daterange: [],
      options: [],
      formLock: {},
      actionType: "",
      fromTitle: "",
      loadingT: false,
      msg: 'test',
      isShowInit: true,
      isInit: false,
      isShowBoxLock: false,
      boxLockForm: {
        from: null,
        to: null
      },
      setMode: 0,
      keyInfo: {
        "blacklistflag": 0,
        "device": 1287,
        "id": null,
        "mode": 16,
        "multitask": false,
        "power": 100,
        "protocol": 13,
        "recordCount": 394,
        "sing": 0,
        "taskCount": 0,
        "time": null,
        "type": 2,
        "userCount": 1,
        "userTotle": 1,
        "ver": 259,
        "voltage": 4
      },
      columnList: {
        simple: [
          {
            type: "index",
            label: "序号",
            width: "55",
          },
          {
            prop: "keyid",
            label: "钥匙编号",
          },
          {
            prop: "name",
            label: "钥匙名称",
          },
          {
            prop: "cmd",
            label: "钥匙模式",
            function: (row) => {
              //9.管理钥匙, 10.开关锁钥匙，17.设置锁密钥钥匙,18.黑名单钥匙,19.采集锁号钥匙
              let displayMap = {
                9: "管理钥匙",
                10: "开关锁钥匙",
                17: "设置锁密钥钥匙",
                18: "黑名单钥匙",
                19: "采集锁号钥匙"
              };
              return displayMap[row.cmd] ? displayMap[row.cmd] : row.cmd;
            }
          },
          {
            prop: "nickName",
            label: "操作人",
          },
          {
            prop: "flag",
            label: "操作结果",
            function: row => {
              //               如果flag1 = 0 并且 status = 0 开锁操作,并且开锁成功。
              //                如果flag1 = 0 并且 status = 1 为关锁操作，并且关锁成功。
              //                如果 flag1!=0 并且 status = 0 为关锁操作， 关锁失败，当前锁状体为开启状态。
              //                如果 flag1!=0 并且 status = 1 为开锁操作，开锁失败，当前锁体状体为关闭状态。
              if (row.flag1 == 0) {
                if (row.status == 0) {
                  return "开锁成功";
                } else {
                  return "关锁成功";
                }
              } else {
                if (row.status == 0) {
                  return "关锁失败";
                } else {
                  return "开锁失败";
                }
              }
            }
          },
          {
            prop: "flag1",
            label: "操作",
            function: row => {
              let displayMap = {
                254: "标志匹配失败记录",
                255: "该钥匙为黑名单钥匙",
                252: "钥匙已经转动到开锁位置，但是没有弹出锁梁",
                0: "成功",
                4: "开关锁失败",
                16: "时区不匹配",
                18: "黑名单标记钥匙",
                33: "与下载的锁号不匹配",
                64: "钥匙与锁密码不匹配",
                114: "任务无效",
                128: "采集的锁为防火门锁芯，左开",
                144: "采集的锁为防火门锁芯，右开",
                70: "密码清除成功",
                71: "密码清除失败",
              };
              return displayMap[row.flag1] ? displayMap[row.flag1] : row.flag1;
            }
          },

          {
            prop: "lockid",
            label: "锁号",
          },
          {
            prop: "code",
            label: "容器编码",
          },
          {
            prop: "status",
            label: "锁状态",
            function: row => {
              //0 开启状态，1关闭状态
              let displayMap = {
                0: "开启状态",
                1: "关闭状态"
              };
              return displayMap[row.status];
            }
          },
          {
            prop: "time",
            label: "时间",
          }
        ]
      },
      tableData: [],
      total: 0,
      queryParams: {
        from: currentTime(),
        to: getLastDayOfNaturalMonth(),
        pageNum: 1,
        pageSize: 10
      },
      isLoadDing: false
    }
  },
  created() {
    this.getKeysa()
    this.initData();
    this.readLockRecordAction();
  },
  methods: {
    reset() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        from: currentTime(),
        to: getLastDayOfNaturalMonth(),
      }
      this.daterange = [];
      this.readLockRecordAction()
    },
    onSubmit() {
      if (Array.isArray(this.daterange) && this.daterange.length) {
        this.queryParams.from = this.daterange[0]
        this.queryParams.to = this.daterange[1]
      } else {
        this.queryParams.from = null
        this.queryParams.to = null
      }
      this.queryParams.pageNum = 1
      this.queryParams.pageSize = 10
      this.readLockRecordAction()
    },
    getKeysa() {
      getKeys().then(res => {
        this.options = res.data || []
      })
    },
    getEndBoxLockAction() {
      this.$confirm('是否确定初始化单位箱子?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        initCarrier().then(res => {
          if (res.msg === "操作成功") {
            this.$notify(
                {
                  title: '成功',
                  message: res.msg,
                  type: 'success'
                }
            )

          }
        });
      })
    },

    // 配置重置
    getBoxReset(row) {
      console.log(row)
      this.$confirm('是否确定重置配置?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        boxReset(row.id).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '重置成功',
              type: 'success'
            });
          }
        })
      })

    },
    getInitCarrierDestroy() {
      this.$confirm('是否确定重置中心箱子?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        initCarrierDestroy().then(res => {
          if (res.code === 200) {
            this.$message({
              message: '中心箱子重置成功',
              type: 'success'
            });
          }
        })
      })

    },
    getChangeKeyCenter() {
      this.$confirm('是否确定重置钥匙?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        changeKeyCenter().then(res => {
          if (res.code === 200) {
            //提示关闭软件重启
            this.$confirm('重置钥匙成功，请关闭软件重启', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
            })
            this.getKeysa();
            this.isShowInit = true;
            this.description = true
            this.readLockRecordAction();
          }
        })
      })

    },
    initData() {
      this.loadingT = true
      getKeyInfo().then(result => {
        if (result.msg === "等待设备连接超时") {
          this.$notify({
            title: '错误',
            message: "请链接设备",
            type: 'error'
          });
          this.isShowInit = false;
          this.description = false
        } else if (result.msg === "钥匙未初始化") {
          this.$notify({
            title: '错误',
            message: "请初始化设备",
            type: 'error'
          });
          this.isShowInit = true;
          this.description = true
        } else {
          this.keyInfo = result.data;
          this.isShowInit = false;
          this.description = true
        }
      }).finally(() => {
        setTimeout(() => {
          this.isInit = true;
          // this.getMode();
          this.loadingT = false
        }, 1500)
      });
    },
    endBoxLockAction() {
      setReadKey().then(result => {
        if (result.msg !== "操作成功") {
          this.$notify({
            title: '错误',
            message: result.msg,
            type: 'error'
          });
        } else {
          this.$notify({
            title: '成功',
            message: result.msg,
            type: 'success'
          });
        }
      }).finally(() => {
        this.isShowBoxLock = false;
        this.initData();
      });
    },
    setOptModeAction(model) {
      this.$confirm('是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.isLoadDing = true;
        setOptMode(model).then(result => {
          if (result.msg !== "操作成功") {
            this.$notify({
              title: '错误',
              message: result.msg,
              type: 'error'
            });
          } else {
            this.$notify({
              title: '成功',
              message: result.msg,
              type: 'success'
            });
          }
        }).finally(() => {
          this.initData();
          this.isLoadDing = false;
        });
      }).catch(e => {
        console.error(e);
      });

    },
    setBlankKeyAction() {
      this.$confirm('清除钥匙信息?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        setBlankKey().then(result => {
          if (result.msg !== "操作成功") {
            this.$notify({
              title: '错误',
              message: result.msg,
              type: 'error'
            });
          } else {
            this.$notify({
              title: '成功',
              message: result.msg,
              type: 'success'
            });
          }
        }).finally(() => {
          this.initData();
        });
      }).catch(() => {
        return;
      });
    },

    initKeyAction() {
      this.$refs['formLock'].validate((valid) => {
        if (valid) {
          this.loadingT = true
          initKey(this.formLock).finally(() => {
            this.loadingT = false
            //刷新页面
            this.formLock = ''
            this.initData();
          });
        } else {
          return false;
        }
      });

    },
    //刷新数据
    reLoadData() {
      setReadKeyLock().then(res => {
        if (res.code === 200) {
          this.$notify({

            message: res.msg,
            type: 'success'
          });
          this.readLockRecordAction()
        }
      })
    },
    //获取列表
    getList() {
      this.queryParams.izInit = false;
      this.queryParams.clearFlag = false;
      this.readLockRecordAction();
    },
    readLockRecordActionWithLoading() {
      this.isLoadDing = true;
      this.readLockRecordAction();
    },
    readLockRecordAction() {
      let that = this;
      console.log(this.queryParams)
      readLockRecord(this.queryParams).then(result => {
        if (result.msg !== "操作成功") {
          this.$notify({
            title: '错误',
            message: result.msg,
            type: 'error'
          });
        } else {
          that.tableData = result.data.rows || [];
          that.total = result.data.total;
          that.keyInfo.recordCount = result.data.total;
        }
      }).finally(() => {
        that.isLoadDing = false;
      });
    },
    //获取模式
    async getMode() {
      let result = await getKeyMode();
      this.setMode = result.data;
      this.isLoadDing = false;
    }
  },
  computed: {
    displayModel() {
      let display = {
        0: "空白钥匙",
        10: "开关锁",
        16: "事件钥匙",
        17: "初始化钥匙",
        18: "黑名单钥匙",
        19: "采集锁"
      };
      return (name) => {
        return display[name];
      }
    },
    displaySetMode() {
      let display = {
        10: "开关锁钥匙",
        17: "设置锁密钥钥匙",
        18: "黑名单钥匙",
        19: "采集锁号钥匙"
      };
      return (name) => {
        return display[name];
      }

    }
  }
}
</script>

<style scoped lang="scss">
::v-deep .el-form-item {
  margin: 0 !important
}

.popBtn {
  width: 140px;
  margin-bottom: 5px;
  letter-spacing: 2px;
}
</style>
