import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import RoomTypesView from "../views/room-types/RoomTypesView.vue";
import RoomTypeFormView from "../views/room-types/RoomTypeFormView.vue";
import RoomTypeDetailView from "../views/room-types/RoomTypeDetailView.vue";
import AdminDashboard from "../views/admin/AdminDashboard.vue";
import DashboadStaff from "../views/staff/DashboadStaff.vue";
import Adminlayout from "../Layouts/Adminlayout.vue";
import AdminUser from "../views/admin/AdminUser.vue";
import AdminRoomType from "../views/admin/AdminRoomType.vue";
import AdminRooms from "../views/admin/AdminRooms.vue";
import AdminNightRate from "../views/admin/AdminNightRate.vue";
import AdminReservation from "../views/admin/AdminReservation.vue";
import AdminReport from "../views/admin/AdminReport.vue";
import AdminSetting from "../views/admin/Setting/AdminSetting.vue";
import AdminNotification from "../views/admin/AdminNotification.vue";
import AdminAccount from "../views/admin/AdminAccount.vue";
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
        path:'/roomtypes',
        redirect:'/room-types',
    },
    {
        path:'/admin',
        component:Adminlayout,
        meta:{requireAuth:true,role:'admin'},
        children:[
            {
                path:'',
                redirect:'/admin/dashboard'
            },
            {
                path:'dashboard',
                component:AdminDashboard
            },
            {
                path:'user',
                component:AdminUser
            },
            {
                path:'roomtype',
                component:AdminRoomType
            },
          
            {
                path:'room',
                component:AdminRooms
            },
          
            {
                path:'nightrate',
                component:AdminNightRate
            },
          
            {
                path:'reservation',
                component:AdminReservation
            },
          
            {
                path:'report',
                component:AdminReport
            },
            {
                path:'setting',
                component:AdminSetting
            },
            {
                path:'notification',
                component:AdminNotification
            },
            {
                path:'account',
                component:AdminAccount
            },

        ]
    },
    {
        path:'/staff/staffdashboard',
        component:DashboadStaff,
        meta:{requireAuth:true,role:'staff'}

    }
   

]
const router=createRouter({
    history:createWebHistory(),
    routes,
})



export default router;
