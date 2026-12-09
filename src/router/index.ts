import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import RoomTypesView from "../views/room-types/RoomTypesView.vue";
import RoomTypeFormView from "../views/room-types/RoomTypeFormView.vue";
import RoomTypeDetailView from "../views/room-types/RoomTypeDetailView.vue";
import RoomTypeDeleteView from "../views/room-types/RoomTypeDeleteView.vue";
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
        path:'/room-types',
        name:'room-types',
        component:RoomTypesView
    },
    {
        path:'/room-types/new',
        name:'room-type-create',
        component:RoomTypeFormView
    },
    {
        path:'/room-types/:id',
        name:'room-type-detail',
        component:RoomTypeDetailView,
        props: true,
    },
    {
        path:'/room-types/:id/edit',
        name:'room-type-edit',
        component:RoomTypeFormView,
        props: true,
    },
    {
        path:'/room-types/:id/delete',
        name:'room-type-delete',
        component:RoomTypeDeleteView,
        props: true,
    },
    {
        path:'/roomtypes',
        redirect:'/room-types',
    },
]
const router=createRouter({
    history:createWebHistory(),
    routes,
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
