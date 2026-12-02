const mongoose = require("mongoose")

// SCHEMA AND MODEL FOR CHATS
const chatModel = mongoose.Schema(
    {
        chatName : {type:String, trim:true},
        isGroupChat : {type:Boolean,default:false},
        users : [
           { type : mongoose.Schema.Types.ObjectId,
            ref : "User"}
        ],
        latestMessage : {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Message"},
        groupAdmin : {type:mongoose.Schema.Types.ObjectId,
                      ref:"User"}

    },{timestamps:true}
)

chatModel.index({ users: 1, updatedAt: -1 });
chatModel.index({ isGroupChat: 1, users: 1, updatedAt: -1 });

const Chat = mongoose.model("Chat",chatModel)
module.exports = Chat