const { logError } = require('./logger');
const userModel = require('../api/user/model');
const inquiryModel = require('../api/inquiry-management/model');
const addLibraryModel = require('../api/add-library/model');
const notifModel = require('../api/notification/notification/model');
const notifTokenModel = require('../api/notification/notificationToken/model');
const countryModel = require('../api/common/country/model');
const currencyModel = require('../api/common/currency/model');
const submitComplaintModel = require('../api/submit-complaint/model');
const helpModel = require('../api/help/model');
const enrollmentFeeModel = require('../api/master/enrollment-fee/model');
const collectionManagmentModel = require('../api/master/collection-managment/model');
const invoiceManagementModel = require('../api/master/invoice-management/model');
const manageNoticeModel = require('../api/master/manage-notice/model');
const planManagementModel = require('../api/master/plan-management/model');
const taxManagementModel = require('../api/master/tax-management/model');
const userManagmentIdModel = require('../api/master/user-managment/model');
const seatModel = require('../api/seat/model');
const memberModel = require('../api/member/model/model');
const sliderModel = require('../api/slider/model');
const addExpenseModel = require('../api/add-expense/model');
const attendanceModel = require('../api/attendance/model');
const smsCounterModel = require('../api/sms_counter/model');
const smsTempModel = require('../api/sms_template/model');
const qrCodeModel = require('../api/qr-code/model');
const userAdminModel = require('../admin/auth/model');
const quizModel = require('../api/quiz-daily/model');
const paymentModel = require('../api/payment/model');
const addPayModel = require('../api/member/model/add-pay.model');

async function userIdAutoI() {
    try {
        const getLastItem = await userModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function userAdminIdAutoI() {
    try {
        const getLastItem = await userAdminModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function inquiryIdAutoI() {
    try {
        const getLastItem = await inquiryModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function notifIdAutoI() {
    try {
        const getLastItem = await notifModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function notifTokenIdAutoI() {
    try {
        const getLastItem = await notifTokenModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function addLibraryIdAutoI() {
    try {
        const getLastItem = await addLibraryModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function countryIdAutoI() {
    try {
        const getLastItem = await countryModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function currencyIdAutoI() {
    try {
        const getLastItem = await currencyModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function submitComplaintIdAutoI() {
    try {
        const getLastItem = await submitComplaintModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function helpIdAutoI() {
    try {
        const getLastItem = await helpModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function enrollmentFeeIdAutoI() {
    try {
        const getLastItem = await enrollmentFeeModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}

async function invoiceManagementIdAutoI() {
    try {
        const getLastItem = await invoiceManagementModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function collectionManagmentIdAutoI() {
    try {
        const getLastItem = await collectionManagmentModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function manageNoticeIdAutoI() {
    try {
        const getLastItem = await manageNoticeModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function planManagementIdAutoI() {
    try {
        const getLastItem = await planManagementModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function taxManagementIdAutoI() {
    try {
        const getLastItem = await taxManagementModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function userManagmentIdAutoI() {
    try {
        const getLastItem = await userManagmentIdModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function seatIdAutoI() {
    try {
        const getLastItem = await seatModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function seatIdFind(library_id) {
    try {
        const getLastItem = await seatModel.find({library_id}).sort({ id: -1 }).limit(1);
        const seat_id = getLastItem.length > 0 ? getLastItem[0].seat_id + 1 : 1;
        return seat_id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function memberIdAutoI() {
    try {
        const getLastItem = await memberModel.find({deletedAt: false}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function memberIdFind(library_id) {
    try {
        const getLastItem = await memberModel.find({library_id,deletedAt: false}).sort({ id: -1 }).limit(1);
        const member_id = getLastItem.length > 0 ? getLastItem[0].member_id + 1 : 1;
        return member_id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function memberPaymentIdFind({ library_id, member_id }) {
    try {
        const member = await memberModel.findOne(
            { library_id, member_id ,deletedAt: false},
            { payment: 1 }
        );

        if (!member || !member.payment ) {
            return 1; // If no payments, start from 1
        }

        // Find the max payment id inside the payments array
        const maxId = Math.max(...member.payment.map(p => p.id || 0));
        return maxId + 1;

    } catch (error) {
        logError(error);
        throw error;
    }
}



async function sliderIdAutoI() {
    try {
        const getLastItem = await sliderModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function addExpenseIdAutoI() {
    try {
        const getLastItem = await addExpenseModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function attendanceIdAutoI() {
    try {
        const getLastItem = await attendanceModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function qrCodeIdAutoI() {
    try {
        const getLastItem = await qrCodeModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function smsTempIdAutoI() {
    try {
        const getLastItem = await smsTempModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function smsCounterIdAutoI() {
    try {
        const getLastItem = await smsCounterModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function quizIdAutoI() {
    try {
        const getLastItem = await quizModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function paymentIdAutoI() {
    try {
        const getLastItem = await paymentModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}
async function addPayIdAutoI() {
    try {
        const getLastItem = await addPayModel.find({}).sort({ id: -1 }).limit(1);
        const id = getLastItem.length > 0 ? getLastItem[0].id + 1 : 1;
        return id;
    } catch (error) {
        logError(error);
        throw error;
    }
}

module.exports = { userIdAutoI,inquiryIdAutoI, notifIdAutoI, notifTokenIdAutoI, addLibraryIdAutoI, countryIdAutoI, currencyIdAutoI, submitComplaintIdAutoI, helpIdAutoI,
    enrollmentFeeIdAutoI,invoiceManagementIdAutoI,collectionManagmentIdAutoI,manageNoticeIdAutoI,planManagementIdAutoI,taxManagementIdAutoI,userManagmentIdAutoI,
    seatIdAutoI,memberIdAutoI,memberIdFind,memberPaymentIdFind,seatIdFind,sliderIdAutoI,addExpenseIdAutoI,attendanceIdAutoI,qrCodeIdAutoI,smsCounterIdAutoI,smsTempIdAutoI,userAdminIdAutoI,quizIdAutoI,paymentIdAutoI
    ,addPayIdAutoI,
};
