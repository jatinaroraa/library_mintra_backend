const express = require('express');
const userRoute = require('./user/router');
const inquiryRoute = require("./inquiry-management/router");
const addLibraryRoute = require("./add-library/router");
const notificationRoute = require("./notification/index");
const commonRoute = require("./common/index");
const submitComplaintRoute = require("./submit-complaint/router");
const helpRoute = require("./help/router");
const masterRoute = require("./master/index");
const seatRoute = require("./seat/router");
const memberRoute = require("./member/router");
const sliderRoute = require("./slider/router");
const addExpenseRoute = require("./add-expense/router");
const attendanceRoute = require("./attendance/router");
const smsCounterRoute = require("./sms_counter/router");
const smsTemplateRoute = require("./sms_template/router");
const qrCodeRoute = require("./qr-code/router");
const quizRoute = require("./quiz-daily/router");
const versionRoute = require("./version/router");
const paymentRoute = require("./payment/router");

const router = express.Router();

const routes = [
    {
        path: '/slider',
        route: sliderRoute
    },
    {
        path: '/user',
        route: userRoute
    },
    {
        path: '/inquiry',
        route: inquiryRoute
    },
    {
        path: '/add-library',
        route: addLibraryRoute
    },
    {
        path: '/notification',
        route: notificationRoute
    },
    {
        path: '/submit-complaint',
        route: submitComplaintRoute
    },
    {
        path: '/help',
        route: helpRoute
    },
    {
        path: '/common',
        route: commonRoute
    },
    {
        path: '/master',
        route: masterRoute
    },
    {
        path: '/seat',
        route: seatRoute
    },
    {
        path: '/member',
        route: memberRoute
    },
    {
        path: '/add-expense',
        route: addExpenseRoute
    },
    {
        path: '/attendance',
        route: attendanceRoute
    },
    {
        path: '/sms-counter',
        route: smsCounterRoute
    }, 
    {
        path: '/sms-template',
        route: smsTemplateRoute
    }, 
    {
        path: '/qr-code',
        route: qrCodeRoute
    },
    {
        path: '/quiz',
        route: quizRoute
    },
    {
        path: '/version',
        route: versionRoute
    },
    {
        path: '/payment',
        route: paymentRoute
    }

];
routes.forEach((route) => {
    router.use(route.path, route.route);
});
module.exports = router;