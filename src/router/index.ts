import { createRouter,createWebHistory } from "vue-router";
import Register from "../view/auth/Register.vue";
import Login from "../view/auth/Login.vue";

const routes=[
    {
        path:"/register",
        name:"Register",
        component:Register
    },
    {
        path:"/login",
        name:"Login",
        component:Login
    }
]
const router=createRouter({
    history:createWebHistory(),
    routes
})
export default router;