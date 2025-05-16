<template>
  <div class="navbar">
    <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container" @toggleClick="toggleSideBar" />

    <breadcrumb id="breadcrumb-container" class="breadcrumb-container" v-if="!topNav"/>
    <top-nav id="topmenu-container" class="topmenu-container" v-if="topNav"/>

    <div class="right-menu">
      <template v-if="device!=='mobile'">
        <search id="header-search" class="right-menu-item" />
        <el-dropdown class="right-menu-item" trigger="click" placement="bottom" @command="toMessage" @visible-change="changeDrop">
          <span class="el-dropdown-link">
            <el-badge :value="msgTotal" class="el-icon-message-solid">
            </el-badge>
          </span>
          <el-dropdown-menu slot="dropdown">
            <div class="message-container">
              <div class="message-title">消息通知</div>
              <ul class="message-list">
                <li class="message-item" v-for="(item, idx) in messageList" :key="idx">
                  <div class="message-content">
                    <span>{{ item.noticeTitle }}</span>
                    <span>{{ item.createTime }}</span>
                  </div>
                  <div>{{ item.noticeContent }}</div>
                </li>
              </ul>
              <div class="message-footer">
                <el-dropdown-item>进入消息中心</el-dropdown-item>
              </div>
            </div>
          </el-dropdown-menu>
        </el-dropdown>

        <screenfull id="screenfull" class="right-menu-item hover-effect" />

        <el-tooltip content="布局大小" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip>

      </template>

      <el-dropdown class="avatar-container right-menu-item hover-effect" trigger="click">
        <div class="avatar-wrapper">
          <img :src="avatar" class="user-avatar">
          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <router-link to="/user/profile">
            <el-dropdown-item  style="text-align: center;" >个人中心</el-dropdown-item>
          </router-link>
          <el-dropdown-item @click.native="setting = true" style="text-align: center;">
            <span>布局设置</span>
          </el-dropdown-item>
          <el-dropdown-item divided @click.native="logout"  style="text-align: center;">
            <span>退出登录</span>
          </el-dropdown-item>
          <el-dropdown-item divided   style="text-align: center;">
            <span>版本:V3.1.0</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/Breadcrumb'
import TopNav from '@/components/TopNav'
import Hamburger from '@/components/Hamburger'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import Search from '@/components/HeaderSearch'
import RuoYiGit from '@/components/RuoYi/Git'
import RuoYiDoc from '@/components/RuoYi/Doc'
import { getPersonalList,putNotice } from "@/api/system/user";
import Scoket from "@/utils/scoket.js"
import { listConfig } from "@/api/system/config";
export default {
  data () {
    return {
      ws:null,
      messageList: [],
      msgTotal: 0,
      times:null,
    }
  },
  components: {
    Breadcrumb,
    TopNav,
    Hamburger,
    Screenfull,
    SizeSelect,
    Search,
    RuoYiGit,
    RuoYiDoc
  },
  computed: {
    ...mapGetters([
      'sidebar',
      'avatar',
      'device'
    ]),
    setting: {
      get() {
        return this.$store.state.settings.showSettings
      },
      set(val) {
        this.$store.dispatch('settings/changeSetting', {
          key: 'showSettings',
          value: val
        })
      }
    },
    topNav: {
      get() {
        return this.$store.state.settings.topNav
      }
    }
  },
  mounted() {
    this.getMessage(true);
    this.getConfig().then((configValue) => {
      this.createWebSoket(configValue)
    })

  },
  methods: {
    createWebSoket(configValue) {
      // 没有特殊要求传参 随意定
      let id = this.$store.getters.userId;
      this.ws = new Scoket(id, configValue)
      this.ws.subscribe('msg', (data) => {
        this.onWsMessage(data)
      })
    },
    onWsMessage(data) {
      if (!this.isJsonString(data)) {
        console.log(data, '接受的消息')
        this.$store.dispatch('setMsgNum', 1)
        this.$notify({
          title: '警告',
          message: data,
          type: 'warning'
        });
      }
    },
    isJsonString(str) {
      try {
        JSON.parse(str);
      } catch (e) {
        return false;
      }
      return true;
    },
    async getConfig() {
      let res = await listConfig({ configKey: 'sys.webSocket.str' })
      return res.rows[0]?.configValue
    },
    toMessage() {
      this.$router.push({ path: '/message/message' })
    },
    async getMessage(bool) {
      let res = await getPersonalList()
      this.messageList = res.rows
      this.msgTotal = res.total
      if (bool) {
        this.setIntervalMsg()
      }
    },
    setIntervalMsg() {
      this.times = setInterval(() => {
        this.getMessage(false)
      }, 10000)
    },
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    async logout() {
      this.$confirm('确定注销并退出系统吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        clearInterval(this.times);
        this.times = null;
        // 关闭scoket
        if(this.ws) {
          this.ws.closeWebsocket()
          this.ws.unsubscribe('msg')
        }
        this.$store.dispatch('LogOut').then(() => {
          location.href = '/index';
        })
      }).catch((e) => {
        console.log(e)
      });
    },
    async changeDrop(bool){
      if(!bool){
        for (let i = 0; i < this.messageList.length; i++) {
          let row = this.messageList[i];
          row.status = 1;
          let res = await putNotice(row);
          if (res.code == 200) {
            this.msgTotal--;
          }
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background .3s;
    -webkit-tap-highlight-color:transparent;

    &:hover {
      background: rgba(0, 0, 0, .025)
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .topmenu-container {
    position: absolute;
    left: 50px;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 15px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background .3s;

        &:hover {
          background: rgba(0, 0, 0, .025)
        }
      }
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }

  }
}
.message-container{
  width: 320px;
  display: flex;
  flex-direction: column;
  padding: 15px 15px 0 15px;
  color: #555;
  .message-title{
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 15px;
    text-align: center;
  }
  .message-list{
    width: 100%;
    height: 350px;
    padding-left: 0 !important;
    overflow: auto; /* 启用滚动 */
    -ms-overflow-style: none; /* IE 和 Edge */
    scrollbar-width: none; /* Firefox */
    .message-item{
      width: 100%;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      font-size: 14px;
      padding: 5px 3px;
      border-bottom: 1px solid #eee;
      .message-content{
        display: flex;
        justify-content: space-between;
      }
    }
  }
  /* 兼容所有浏览器的通用方法 */
  .message-list::-webkit-scrollbar {
      display: none;
    }
  li {
    list-style-type: none;
  }
  .message-footer{
    padding-top: 8px;
    border-top: 1px solid #eee;
    text-align: center;
    cursor: pointer;
  }
}
.el-icon-message-solid{
  font-size: 20px;
  cursor: pointer;
}
</style>
