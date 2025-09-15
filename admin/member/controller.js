const memberModel = require("../../api/member/model/model");

const memberView = async (req, res) => {
  try {
    let member = await memberModel.find({deletedAt: false}).sort({ id: -1 });
    res.render("member", { member });
  } catch (err) {
    console.error(err.message);
    res.redirect("/admin/500-error");
  }
};
const memberPreView = async (req, res) => {
  try {
    let id = req.params.id;
    let member = await memberModel.findOne({ id, deletedAt: false });
    res.render("member/view", { member });
  } catch (err) {
    console.error(err.message);
    res.redirect("/admin/500-error");
  }
};
const memberEdit = async (req, res) => {
  try {
    let id = req.params.id;
    let member = await memberModel.findOne({ id ,deletedAt: false});
    res.render("member/edit", { member });
  } catch (err) {
    console.error(err.message);
    res.redirect("/admin/500-error");
  }
};
const memberDelete = async (req, res) => {
  try {
    const id = req.params.id; // Get quiz ID from URL
    const deletedData = await memberModel.findOneAndDelete({ id: id,deletedAt: false });
    if (!deletedData) {
      req.session.message = {
        type: "error",
        heading: "Delete Member",
        title: "Member not found or unauthorized.",
      };
      return res.redirect("/admin/member");
    }

    req.session.message = {
      type: "success",
      heading: "Delete Member",
      title: "Member deleted successfully.",
    };

    return res.redirect("/admin/member");
  } catch (err) {
    console.error("Delete Error:", err.message);

    req.session.message = {
      type: "error",
      heading: "Error",
      title: "Something went wrong. Please try again.",
    };

    return res.redirect("/admin/member");
  }
};
module.exports = {
  memberView,
  memberPreView,
  memberEdit,
  memberDelete,
};
