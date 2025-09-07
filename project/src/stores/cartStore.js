//封装购物车模块

import { defineStore } from "pinia"
import { ref } from "vue"
import { useUserStore } from "./userStore"
import { computed } from "vue"
import { insertCartAPI, findNewCartListAPI, delCartAPI } from "@/api/cart"

export const useCartStore = defineStore('cart', () => {
  const userStore = useUserStore()
  const isLogin = computed(() => userStore.userInfo.token)
  // 1.定义state - cartList
  const cartList = ref([])
  // 获取最新购物车列表action
  const updateNewList = async () => {
    const res = await findNewCartListAPI()
    cartList.value = res.result
  }
  // 2.定义actions - addCart
  const addCart = async (goods) => {
    const { skuId, count } = goods
    if (isLogin.value) {
      //登录之后的加入购物车逻辑
      await insertCartAPI({ skuId, count })
      updateNewList()

    } else {
      // 添加购物车操作
      // 已添加过 - count + 1
      // 没有添加过 - 直接push
      //思路：通过匹配传递过来的商品对象中的skuId能不能再cartList中找到，找到了就是添加过
      const item = cartList.value.find((item) => goods.skuId === item.skuId)
      if (item) {
        //找到了
        item.count++
      } else {
        //没找到
        cartList.value.push(goods)
      }
    }
  }

  //删除购物车
  const delCart = async (skuId) => {
    if (isLogin.value) {
      //调用接口实现接口购物车中的删除功能
      await delCartAPI([skuId])
      updateNewList()
    } else {
      //1.找到要删除项的下标值 - splice
      //2.使用数组的过滤方法 - filter
      const idx = cartList.value.findIndex((item) => item.skuId === skuId)
      cartList.value.splice(idx, 1)
    }

  }

  //清除购物车
  const clearCart = () => {
    cartList.value = []
  }

  //单选功能
  const singleCheck = (skuId, selected) => {
    // 通过skuId找到要修改的那一项 然后把它的selected修改为传过来的selected
    const item = cartList.value.find((item) => item.skuId === skuId)
    item.selected = selected
  }

  //全选功能
  const allCheck = (selected) => {
    // 遍历cartList，把所有项的selected修改为selected
    cartList.value.forEach(item => {
      item.selected = selected
    })
  }

  //计算属性
  // 1.总的数量 所有项的count之和
  const allCount = computed(() => cartList.value.reduce((a, c) => a + c.count, 0))
  // 2.总的价格 所有项的price乘以count之和
  const allPrice = computed(() => cartList.value.reduce((a, c) => a + c.price * c.count, 0))
  // 3.已选择数量
  const selectedCount = computed(() => cartList.value.filter((item) => item.selected).reduce((a, c) => a + c.count, 0))
  // 4.已选择商品价格合计
  const selectedPrice = computed(() => cartList.value.filter((item) => item.selected).reduce((a, c) => a + c.price * c.count, 0))

  //是否全选
  const isAll = computed(() => cartList.value.every((item) => item.selected))


  return {
    cartList,
    addCart,
    delCart,
    isAll,
    allCount,
    allPrice,
    clearCart,
    selectedCount,
    selectedPrice,
    singleCheck,
    allCheck,
    updateNewList
  }
},
  {
    persist: true
  }
)