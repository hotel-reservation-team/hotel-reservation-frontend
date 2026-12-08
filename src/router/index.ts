import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import RoomTypes from "../views/RoomTypesView.vue";
const routes=[
    {
        path:'/',
        redirect:'/login'
    },
    {
        path:'/login',
        component:Login

    },
    {
        path:'/forgot-password',
        component:ForgetPassword

    },
    {
        path:'/reset-password',
        component:ResetPassword

    },
    {
        path:'/register',
        component:Register

    },
    {
        path:'/roomtypes',
        component:RoomTypes
    }
]
const router=createRouter({
    history:createWebHistory(),
    routes
})

// router.beforeEach((to) => {
//     if (to.path === '/forgot-password') {
//         sessionStorage.removeItem('serey-password-reset-complete')
//     }

//     if (to.path === '/reset-password' && sessionStorage.getItem('serey-password-reset-complete') === 'true') {
//         return { path: '/login', replace: true }
//     }
// })

export default router;
